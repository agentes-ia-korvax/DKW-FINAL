# Guia de Migração: localStorage → API Real
# DKW Platform — Transition Playbook

## Premissa

O frontend atual usa stores baseados em localStorage como fonte da verdade.
O objetivo desta migração é tornar o backend PostgreSQL a fonte da verdade,
com o frontend sendo apenas uma camada de apresentação.

A migração acontece por módulo, sem quebrar o que já funciona.
O padrão é: **store atual continua funcionando** enquanto o módulo migrado
passa a usar a API. Não é uma reescrita — é uma substituição gradual.

---

## Fase 0 — Infraestrutura (fazer antes de qualquer coisa)

```bash
# 1. Clonar estrutura
git clone ... && cd dkw-platform

# 2. Subir banco local
docker compose up -d postgres

# 3. Rodar migrations
cd backend && npm install
DATABASE_URL=postgresql://dkw:dkwsecret@localhost:5432/dkwdb npx prisma migrate dev

# 4. Popular seed de desenvolvimento
npm run db:seed

# 5. Iniciar API
npm run dev
# → http://localhost:3001/health deve retornar { status: "ok" }

# 6. Configurar frontend
echo "VITE_API_URL=http://localhost:3001" > ../frontend/.env.local
```

---

## Fase 1 — Auth (1-2 dias)

**Por que primeiro:** todas as outras rotas dependem do JWT.

### O que fazer

1. Criar `frontend/src/pages/Login.jsx` e `Register.jsx`
2. Ao fazer login com sucesso:
   ```js
   const { token, user, workspace } = await auth.login(email, password)
   localStorage.setItem('dkw_jwt', token)
   localStorage.setItem('dkw_user', JSON.stringify(user))
   localStorage.setItem('dkw_workspace', JSON.stringify(workspace))
   ```
3. Adicionar `AuthProvider` que lê o token e expõe `user` e `workspace` via context
4. Proteger rotas: se não há token → redireciona para Login

### Stores afetados
- Nenhum store atual precisa mudar nesta fase
- O `useTheme` e outros stores continuam funcionando normalmente

---

## Fase 2 — Channels (2-3 dias)

**Por que segundo:** define se há canal conectado, o que afeta toda a inbox.

### Substituições

| Antes (channelStore) | Depois (API) |
|---|---|
| `loadLS(LS_KEY_CONNECTIONS, [])` | `await channels.list()` |
| `createConnection()` | `await channels.create({ displayName })` |
| `requestQrCode(id)` | `await channels.getQr(id)` (retorna status + qrCode do banco) |
| `markConnected(id)` | Webhooks da Evolution atualizam o banco automaticamente |
| `disconnectConnection(id)` | `await channels.update(id, { status: 'disconnected' })` |
| `deleteConnection(id)` | `await channels.delete(id)` |

### Como fazer

```jsx
// Antes — channelStore.jsx
const [state, dispatch] = useReducer(reducer, null, () => ({
  connections: loadLS(LS_KEY_CONNECTIONS, []),
  ...
}))

// Depois — usa SWR/React Query para fetch reativo
import useSWR from 'swr'
import { channels as channelsApi } from '../api/client.js'

function useChannels() {
  const { data, mutate } = useSWR('/api/channels', channelsApi.list)
  return {
    connections:       data ?? [],
    hasActiveWhatsApp: (data ?? []).some(c => c.status === 'connected' && c.type === 'whatsapp'),
    connectedChannels: (data ?? []).filter(c => c.status === 'connected'),
    // mutações chamam API e depois invalidam o cache
    createConnection:  async (body) => { await channelsApi.create(body); mutate() },
    deleteConnection:  async (id)   => { await channelsApi.delete(id);   mutate() },
  }
}
```

### QR Code polling

A Evolution envia o QR via webhook (`QRCODE_UPDATED`). O frontend
precisa fazer polling enquanto aguarda a leitura:

```js
// Poll a cada 3s enquanto status === 'qr_ready' ou 'awaiting_scan'
useEffect(() => {
  if (!['qr_ready','awaiting_scan'].includes(conn?.status)) return
  const id = setInterval(async () => {
    const updated = await channels.get(conn.id)
    if (updated.status === 'connected') clearInterval(id)
  }, 3000)
  return () => clearInterval(id)
}, [conn?.status])
```

---

## Fase 3 — Contacts + Deals (3-4 dias)

**Prioridade:** base para todas as outras entidades.

### Substituições

| Antes (entityStore) | Depois (API) |
|---|---|
| `LEADS_INICIAIS` seed | `await contacts.list()` |
| `updateLead(id, patch)` | `await contacts.update(id, patch)` |
| `addLead(data)` | `await contacts.create(data)` |
| `deleteLead(id)` | `await contacts.delete(id)` |
| `metrics` calculado localmente | `await workspace.metrics()` |

### Estratégia

Criar `useContacts()` hook que envolve a API.
O `entityStore.jsx` pode continuar existindo temporariamente como fallback
enquanto todos os módulos migram.

```jsx
// hooks/useContacts.js
import useSWR from 'swr'
import { contacts as contactsApi } from '../api/client.js'

export function useContacts(query = {}) {
  const key = ['/api/contacts', JSON.stringify(query)]
  const { data, mutate, isLoading } = useSWR(key, () => contactsApi.list(query))

  return {
    contacts:  data?.data ?? [],
    total:     data?.total ?? 0,
    isLoading,
    create:    async (body) => { const c = await contactsApi.create(body); mutate(); return c },
    update:    async (id, body) => { await contactsApi.update(id, body); mutate() },
    delete:    async (id) => { await contactsApi.delete(id); mutate() },
  }
}
```

---

## Fase 4 — Conversations + Messages (4-5 dias)

**A mais crítica.** Substitui todo o `conversationsStore` e localStorage de mensagens.

### Substituições

| Antes | Depois |
|---|---|
| `DEMO_CONVERSAS` | `await conversations.list()` |
| `addMessage(convId, msg)` | `await messages.send(convId, { body })` |
| `getMessages(convId)` | `await messages.list(convId)` |
| `updateMessageStatus(...)` | Webhooks `MESSAGES_UPDATE` da Evolution atualizam o banco |
| `markConvRead(convId)` | `await messages.markRead(convId)` |
| Typing indicator (simulado) | WebSocket futuro |

### Inbox state machine — continua igual

A lógica de `resolveInboxState()` permanece no frontend.
A diferença é que `hasConnectedChannel` e `realConversations`
vêm da API, não do store local:

```jsx
const { connections }     = useChannels()          // Fase 2
const { data: convs }     = useSWR('/api/conversations', () => conversations.list())
const hasConnectedChannel = connections.some(c => c.status === 'connected')
const inboxState          = resolveInboxState(hasConnectedChannel, convs?.data ?? [])
```

### Mensagens em tempo real

Enquanto WebSocket não existe, use polling leve:

```js
// Poll mensagens novas a cada 5s quando a conversa está aberta
useSWR(`/api/messages/${convId}`, () => messages.list(convId), {
  refreshInterval: 5000,
  revalidateOnFocus: true,
})
```

Quando Evolution enviar webhook de nova mensagem → backend persiste →
próximo poll do frontend busca a mensagem nova.

---

## Fase 5 — Timeline + Activities (2-3 dias)

Essas já têm motor real no backend. A migração é simples:

```js
// Timeline
const { data: events } = useSWR(`/api/timeline/${contactId}`, () => timeline.get(contactId))

// Activities
const { data } = useSWR('/api/activities', () => activities.list({ status: 'pending' }))
```

---

## Fase 6 — Dashboard metrics (1 dia)

Substituir cálculos locais por endpoint de métricas:

```jsx
// Antes
const metrics = { receitaPipeline: leads.reduce(...) }

// Depois
const { data: metrics } = useSWR('/api/workspace/metrics', workspace.metrics, {
  refreshInterval: 30_000,  // atualiza a cada 30s
})
```

---

## O que NÃO migrar ainda

| Módulo | Motivo para manter local |
|---|---|
| `themeStore` (dark/light) | Preferência UI, sem valor em banco |
| `navStore` (navegação) | Estado de UI puro |
| `automationsStore` | Módulo complexo, migrar separado |
| DS Voice (biblioteca) | Migrar quando tiver storage de áudio |
| Configurações de aparência | Preferências UI |

---

## Checklist de deploy em VPS (EasyPanel / Coolify)

```
[ ] Provisionar VPS (mínimo 2GB RAM para Postgres + API)
[ ] Instalar Docker + Docker Compose
[ ] Clonar repositório no servidor
[ ] Criar infra/.env a partir de .env.example
[ ] Gerar JWT_SECRET: openssl rand -base64 32
[ ] Configurar domínio (ex: api.seudominio.com → porta 3001)
[ ] Habilitar HTTPS (Caddy ou Traefik no EasyPanel faz isso automaticamente)
[ ] docker compose -f docker-compose.yml up -d
[ ] Verificar: curl https://api.seudominio.com/health
[ ] Configurar webhook na Evolution: POST https://api.seudominio.com/webhook/evolution
[ ] Configurar webhook no Meta: https://api.seudominio.com/webhook/meta
[ ] Criar primeiro workspace: POST /api/auth/register
```

---

## Resumo da ordem de migração

```
Semana 1: Fase 0 (infra) + Fase 1 (auth)
Semana 2: Fase 2 (channels) + Fase 3 (contacts/deals)
Semana 3: Fase 4 (conversations/messages)
Semana 4: Fase 5 (timeline/activities) + Fase 6 (dashboard)
```

Após a Semana 4, o localStorage pode ser limpo completamente.
O frontend para de ser fonte da verdade.
