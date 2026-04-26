// ─────────────────────────────────────────────────────────────────
//  store/channelStore.jsx — DKW System v5
//
//  Entidade real de conexões de canal.
//  O cliente conecta WhatsApp via QR Code — sem preencher URL ou API key.
//  Configurações técnicas (baseUrl, apiKey master) ficam separadas
//  e invisíveis para o usuário final.
//
//  channelConnection:
//    id, workspaceId, type, provider, mode, instanceName,
//    phoneNumber, status, qrCode, sessionId,
//    connectedAt, lastSeenAt, lastError, createdAt, updatedAt
//
//  status: 'disconnected' | 'creating' | 'awaiting_qr' |
//          'qr_ready' | 'awaiting_scan' | 'connecting' |
//          'connected' | 'error' | 'expired'
// ─────────────────────────────────────────────────────────────────
import { createContext, useContext, useReducer, useEffect, useRef } from 'react'

const LS_KEY_CONNECTIONS = 'dkw_channel_connections_v5'
const LS_KEY_INFRA       = 'dkw_channel_infra_v5'

// ── Configuração técnica interna (NUNCA exposta ao cliente) ───────
const DEFAULT_INFRA = {
  evolution: {
    baseUrl:    '',          // preenchido pelo admin técnico
    apiKey:     '',          // chave master do servidor Evolution
    webhookUrl: '',          // URL do webhook do DKW
    version:    '2.0.0',
  },
}

// ── Conexão demo pré-existente (para demonstração) ────────────────
const CONNECTIONS_INICIAIS = [
  {
    id:           'conn_vendas',
    workspaceId:  'ws1',
    type:         'whatsapp',
    provider:     'evolution',
    mode:         'qr',
    instanceName: 'dkw-vendas-sp',
    phoneNumber:  '+55 11 93000-0001',
    displayName:  'Vendas SP',
    status:       'connected',
    qrCode:       null,
    sessionId:    'sess_abc123',
    connectedAt:  '2025-01-10T09:00:00Z',
    lastSeenAt:   new Date().toISOString(),
    lastError:    null,
    createdAt:    '2025-01-10T08:55:00Z',
    updatedAt:    new Date().toISOString(),
  },
  {
    id:           'conn_suporte',
    workspaceId:  'ws1',
    type:         'whatsapp',
    provider:     'evolution',
    mode:         'qr',
    instanceName: 'dkw-suporte',
    phoneNumber:  '+55 11 93000-0002',
    displayName:  'Suporte',
    status:       'connected',
    qrCode:       null,
    sessionId:    'sess_def456',
    connectedAt:  '2025-01-11T10:00:00Z',
    lastSeenAt:   new Date().toISOString(),
    lastError:    null,
    createdAt:    '2025-01-11T09:55:00Z',
    updatedAt:    new Date().toISOString(),
  },
]

// ── QR Code simulado (padrão QR válido visualmente) ───────────────
// Em produção, viria da Evolution API: GET /instance/connect/{name}
export function generateFakeQr(instanceName) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=WhatsApp%3A${encodeURIComponent(instanceName + Date.now())}&bgcolor=070b14&color=00FF88&margin=2`
}

// ── localStorage helpers ──────────────────────────────────────────
function loadLS(key, fallback) {
  try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : fallback } catch { return fallback }
}
function saveLS(key, val) { try { localStorage.setItem(key, JSON.stringify(val)) } catch {} }

// ── Helpers de ID / timestamp ─────────────────────────────────────
function genConnId()      { return 'conn_' + Date.now() + Math.random().toString(36).slice(2,6) }
function nowISO()         { return new Date().toISOString() }
function slugify(str)     { return str.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,'').slice(0,20) }

// ── Reducer ───────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case 'ADD_CONNECTION':
      return { ...state, connections: [action.conn, ...state.connections] }
    case 'UPDATE_CONNECTION':
      return { ...state, connections: state.connections.map(c => c.id === action.id ? { ...c, ...action.patch, updatedAt: nowISO() } : c) }
    case 'DELETE_CONNECTION':
      return { ...state, connections: state.connections.filter(c => c.id !== action.id) }
    case 'UPDATE_INFRA':
      return { ...state, infra: { ...state.infra, [action.provider]: { ...state.infra[action.provider], ...action.patch } } }
    default:
      return state
  }
}

// ── Context ───────────────────────────────────────────────────────
const ChannelCtx = createContext(null)

export function ChannelProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, () => ({
    connections: loadLS(LS_KEY_CONNECTIONS, []),
    infra:       loadLS(LS_KEY_INFRA,       DEFAULT_INFRA),
  }))

  useEffect(() => { saveLS(LS_KEY_CONNECTIONS, state.connections) }, [state.connections])
  useEffect(() => { saveLS(LS_KEY_INFRA,       state.infra)       }, [state.infra])

  // ── Leitura ────────────────────────────────────────────────────
  const connections        = state.connections
  const infra              = state.infra
  const connectedChannels  = connections.filter(c => c.status === 'connected')
  const hasActiveWhatsApp  = connectedChannels.some(c => c.type === 'whatsapp')

  const getConnection  = (id)  => connections.find(c => c.id === id) ?? null
  const getByInstance  = (name)=> connections.find(c => c.instanceName === name) ?? null
  const whatsAppConns  = ()    => connections.filter(c => c.type === 'whatsapp')

  // ── Mutações ───────────────────────────────────────────────────

  // 1. createConnection — cria registro e inicia fluxo QR
  const createConnection = ({ displayName = 'WhatsApp', type = 'whatsapp' } = {}) => {
    const instanceName = `dkw-${slugify(displayName)}-${Date.now().toString(36)}`
    const conn = {
      id:           genConnId(),
      workspaceId:  'ws1',
      type,
      provider:     'evolution',
      mode:         'qr',
      instanceName,
      phoneNumber:  null,
      displayName,
      status:       'creating',
      qrCode:       null,
      sessionId:    null,
      connectedAt:  null,
      lastSeenAt:   null,
      lastError:    null,
      createdAt:    nowISO(),
      updatedAt:    nowISO(),
    }
    dispatch({ type: 'ADD_CONNECTION', conn })
    return conn
  }

  // 2. requestQrCode — simula chamada à Evolution para obter QR
  const requestQrCode = (id) => {
    dispatch({ type:'UPDATE_CONNECTION', id, patch: { status:'awaiting_qr', qrCode:null } })
    setTimeout(() => {
      const conn = state.connections.find(c => c.id === id) ?? { instanceName:'dkw-new' }
      dispatch({ type:'UPDATE_CONNECTION', id, patch: { status:'qr_ready', qrCode: generateFakeQr(conn.instanceName) } })
      // Após mostrar QR, simular "aguardando leitura"
      setTimeout(() => dispatch({ type:'UPDATE_CONNECTION', id, patch: { status:'awaiting_scan' } }), 500)
    }, 1800)
  }

  // 3. refreshQrCode — novo QR (expirou)
  const refreshQrCode = (id) => {
    const conn = connections.find(c => c.id === id)
    if (!conn) return
    dispatch({ type:'UPDATE_CONNECTION', id, patch: { status:'awaiting_qr', qrCode:null } })
    setTimeout(() => {
      dispatch({ type:'UPDATE_CONNECTION', id, patch: { status:'qr_ready', qrCode: generateFakeQr(conn.instanceName + 'r') } })
      setTimeout(() => dispatch({ type:'UPDATE_CONNECTION', id, patch: { status:'awaiting_scan' } }), 500)
    }, 1200)
  }

  // 4. markConnected — simula leitura do QR e conexão bem-sucedida
  const markConnected = (id, phoneNumber) => {
    const numero = phoneNumber ?? `+55 11 9${Math.floor(Math.random()*9000+1000)}-${Math.floor(Math.random()*9000+1000)}`
    dispatch({
      type:'UPDATE_CONNECTION', id,
      patch: { status:'connecting', qrCode:null }
    })
    setTimeout(() => dispatch({
      type:'UPDATE_CONNECTION', id,
      patch: {
        status:      'connected',
        phoneNumber: numero,
        sessionId:   'sess_' + Math.random().toString(36).slice(2,10),
        connectedAt: nowISO(),
        lastSeenAt:  nowISO(),
        lastError:   null,
        qrCode:      null,
      }
    }), 1400)
  }

  // 5. disconnectConnection
  const disconnectConnection = (id) => {
    dispatch({ type:'UPDATE_CONNECTION', id, patch: { status:'disconnected', phoneNumber:null, sessionId:null, qrCode:null, connectedAt:null } })
  }

  // 6. deleteConnection
  const deleteConnection = (id) => { dispatch({ type:'DELETE_CONNECTION', id }) }

  // 7. syncConnectionStatus — simula polling de status
  const syncConnectionStatus = (id) => {
    const conn = connections.find(c => c.id === id)
    if (!conn || conn.status !== 'connected') return
    dispatch({ type:'UPDATE_CONNECTION', id, patch: { lastSeenAt: nowISO() } })
  }

  // 8. Configuração técnica interna (admin)
  const updateInfra = (provider, patch) => dispatch({ type:'UPDATE_INFRA', provider, patch })

  // ── Helpers para o resto do sistema ───────────────────────────
  // Qual instância Evolution usar para um determinado lead?
  const resolveEvolutionInstance = (lead) => {
    // Se lead tem instância preferida e ela está conectada → usa ela
    if (lead?.providerInstance) {
      const conn = connections.find(c => c.instanceName.includes(lead.providerInstance) && c.status === 'connected')
      if (conn) return conn
    }
    // Fallback: primeira instância conectada
    return connections.find(c => c.provider === 'evolution' && c.status === 'connected') ?? null
  }

  const value = {
    connections, infra,
    connectedChannels, hasActiveWhatsApp,
    getConnection, getByInstance, whatsAppConns,
    createConnection, requestQrCode, refreshQrCode,
    markConnected, disconnectConnection, deleteConnection, syncConnectionStatus,
    updateInfra,
    resolveEvolutionInstance,
  }

  return <ChannelCtx.Provider value={value}>{children}</ChannelCtx.Provider>
}

export function useChannel() {
  const ctx = useContext(ChannelCtx)
  if (!ctx) throw new Error('useChannel must be inside <ChannelProvider>')
  return ctx
}
