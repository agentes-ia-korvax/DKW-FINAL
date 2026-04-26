// frontend/src/api/client.js
//
// Cliente HTTP centralizado para o backend DKW.
// Lê o token JWT do localStorage e injeta em toda requisição.
// Cada módulo do frontend importa funções específicas daqui
// em vez de ler/escrever no localStorage diretamente.
//
// Uso:
//   import { conversations } from '../api/client.js'
//   const { data } = await conversations.list({ channel: 'whatsapp' })

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

function getToken() {
  try { return localStorage.getItem('dkw_jwt') } catch { return null }
}

async function request(method, path, { body, query } = {}) {
  const token = getToken()
  const url   = new URL(`${BASE}${path}`)

  if (query) {
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v))
    })
  }

  const res = await fetch(url.toString(), {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })

  if (res.status === 401) {
    // Token expirado — limpa e redireciona para login
    localStorage.removeItem('dkw_jwt')
    window.location.href = '/login'
    return null
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw Object.assign(new Error(err.error ?? 'API error'), { status: res.status, body: err })
  }

  if (res.status === 204) return null
  return res.json()
}

const get    = (path, query) => request('GET',    path, { query })
const post   = (path, body)  => request('POST',   path, { body  })
const patch  = (path, body)  => request('PATCH',  path, { body  })
const del    = (path)        => request('DELETE',  path)

// ── Auth ──────────────────────────────────────────────────────────
export const auth = {
  login:    (email, password)       => post('/api/auth/login',    { email, password }),
  register: (workspaceName, email, password, name) =>
                                       post('/api/auth/register', { workspaceName, email, password, name }),
  me:       ()                      => get('/api/auth/me'),
}

// ── Conversations ─────────────────────────────────────────────────
export const conversations = {
  list:   (query)  => get('/api/conversations', query),
  get:    (id)     => get(`/api/conversations/${id}`),
  update: (id, body) => patch(`/api/conversations/${id}`, body),
  create: (body)   => post('/api/conversations', body),
}

// ── Messages ──────────────────────────────────────────────────────
export const messages = {
  list:      (convId, query) => get(`/api/messages/${convId}`, query),
  send:      (convId, body)  => post(`/api/messages/${convId}`, { body, type: 'text' }),
  sendAudio: (convId, body)  => post(`/api/messages/${convId}/audio`, body),
  markRead:  (convId)        => patch(`/api/messages/${convId}/read`),
}

// ── Contacts ──────────────────────────────────────────────────────
export const contacts = {
  list:   (query)    => get('/api/contacts', query),
  get:    (id)       => get(`/api/contacts/${id}`),
  create: (body)     => post('/api/contacts', body),
  update: (id, body) => patch(`/api/contacts/${id}`, body),
  delete: (id)       => del(`/api/contacts/${id}`),
}

// ── Channels ──────────────────────────────────────────────────────
export const channels = {
  list:   ()         => get('/api/channels'),
  create: (body)     => post('/api/channels', body),
  getQr:  (id)       => get(`/api/channels/${id}/qr`),
  update: (id, body) => patch(`/api/channels/${id}`, body),
  delete: (id)       => del(`/api/channels/${id}`),
}

// ── Activities ────────────────────────────────────────────────────
export const activities = {
  list:     (query) => get('/api/activities', query),
  create:   (body)  => post('/api/activities', body),
  complete: (id)    => patch(`/api/activities/${id}/complete`),
  delete:   (id)    => del(`/api/activities/${id}`),
}

// ── Timeline ──────────────────────────────────────────────────────
export const timeline = {
  get:    (contactId)       => get(`/api/timeline/${contactId}`),
  add:    (contactId, body) => post(`/api/timeline/${contactId}`, body),
}

// ── Deals ─────────────────────────────────────────────────────────
export const deals = {
  list:   (query)    => get('/api/deals', query),
  update: (id, body) => patch(`/api/deals/${id}`, body),
}

// ── Workspace metrics ─────────────────────────────────────────────
export const workspace = {
  metrics: () => get('/api/workspace/metrics'),
}
