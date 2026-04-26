# DKW Platform

Stack: **Fastify** + **Prisma** + **PostgreSQL** + **React/Vite**

```
dkw-platform/
├── backend/                 ← Node.js API (Fastify)
│   ├── src/
│   │   ├── server.js        ← entry point, plugins, rotas
│   │   ├── lib/
│   │   │   └── db.js        ← Prisma client singleton
│   │   └── routes/
│   │       ├── auth.js            register · login · me
│   │       ├── conversations.js   list · get · update · create
│   │       ├── messages.js        list · send · sendAudio · markRead
│   │       ├── contacts.js        CRUD + busca + tags
│   │       ├── channels.js        CRUD + QR flow
│   │       ├── activities.js      CRUD + complete
│   │       ├── timeline.js        get · add (imutável)
│   │       ├── deals.js           list · update stage/value
│   │       ├── workspaces.js      metrics (Dashboard KPIs)
│   │       └── webhooks.js        Evolution + Meta receivers
│   └── prisma/
│       ├── schema.prisma    ← modelos PostgreSQL
│       └── seed.js          ← dados iniciais de dev
│
├── frontend/
│   └── src/
│       └── api/
│           └── client.js    ← cliente HTTP (substitui stores)
│
├── infra/
│   └── .env.example         ← template de variáveis
│
├── docker-compose.yml       ← postgres + api + frontend
└── MIGRATION.md             ← guia de transição store → API
```

## Quick Start (local)

```bash
# 1. Copiar variáveis
cp infra/.env.example infra/.env
# Editar infra/.env com suas senhas

# 2. Subir tudo
docker compose up -d

# 3. Rodar migrations + seed
docker compose exec api npx prisma migrate dev --name init
docker compose exec api npm run db:seed

# 4. Testar
curl http://localhost:3001/health
# → { "status": "ok" }

# 5. Primeiro login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@dkw.dev","password":"admin123"}'
```

## Endpoints

| Método | Rota | Descrição |
|---|---|---|
| POST | /api/auth/register | Criar workspace + owner |
| POST | /api/auth/login | Login → JWT |
| GET  | /api/auth/me | Usuário autenticado |
| GET  | /api/conversations | Inbox paginada |
| POST | /api/messages/:convId | Enviar mensagem |
| POST | /api/messages/:convId/audio | Enviar nota de voz |
| GET  | /api/contacts | Listar contatos |
| POST | /api/contacts | Criar contato |
| GET  | /api/channels | Listar conexões de canal |
| POST | /api/channels | Criar conexão → inicia fluxo QR |
| GET  | /api/channels/:id/qr | Obter QR Code |
| GET  | /api/timeline/:contactId | Timeline do contato |
| GET  | /api/workspace/metrics | KPIs do Dashboard |
| POST | /webhook/evolution | Receber eventos da Evolution |
| POST | /webhook/meta | Receber eventos do Meta |

## Banco de dados

```
workspaces ──< users
           ──< channel_connections ──< conversations ──< messages
           ──< contacts ──< conversations
                        ──< timeline_events
                        ──< activities
                        ──  deal (1:1)
                        ──< deals
```

## Deploy em VPS

Ver `MIGRATION.md` — seção "Checklist de deploy".
Compatible com **EasyPanel**, **Coolify**, **Dokku** ou qualquer
host que suporte Docker Compose.
