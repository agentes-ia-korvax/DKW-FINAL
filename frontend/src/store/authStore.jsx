// src/store/authStore.jsx
// Gerencia autenticação real via JWT.
// Lê/escreve token no localStorage.
// Expõe user, workspace, login(), logout(), isAuthenticated.

import { createContext, useContext, useState, useCallback, useEffect } from 'react'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'
const LS_TOKEN = 'dkw_jwt'
const LS_USER  = 'dkw_user'
const LS_WS    = 'dkw_workspace'

function readStorage() {
  try {
    const token     = localStorage.getItem(LS_TOKEN)
    const user      = JSON.parse(localStorage.getItem(LS_USER) ?? 'null')
    const workspace = JSON.parse(localStorage.getItem(LS_WS)   ?? 'null')
    return { token, user, workspace }
  } catch {
    return { token: null, user: null, workspace: null }
  }
}

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [state, setState] = useState(readStorage)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  // Verifica se token ainda é válido ao iniciar
  useEffect(() => {
    if (!state.token) return
    fetch(`${API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${state.token}` },
    }).then(r => {
      if (r.status === 401) logout()
    }).catch(() => {})
  }, []) // eslint-disable-line

  const login = useCallback(async (email, password) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Credenciais inválidas')
        return false
      }
      localStorage.setItem(LS_TOKEN, data.token)
      localStorage.setItem(LS_USER,  JSON.stringify(data.user))
      localStorage.setItem(LS_WS,    JSON.stringify(data.workspace))
      setState({ token: data.token, user: data.user, workspace: data.workspace })
      return true
    } catch {
      setError('Erro de conexão com o servidor')
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(LS_TOKEN)
    localStorage.removeItem(LS_USER)
    localStorage.removeItem(LS_WS)
    setState({ token: null, user: null, workspace: null })
  }, [])

  const register = useCallback(async (workspaceName, email, password, name) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspaceName, email, password, name }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Erro ao criar conta')
        return false
      }
      localStorage.setItem(LS_TOKEN, data.token)
      localStorage.setItem(LS_USER,  JSON.stringify(data.user))
      localStorage.setItem(LS_WS,    JSON.stringify(data.workspace))
      setState({ token: data.token, user: data.user, workspace: data.workspace })
      return true
    } catch {
      setError('Erro de conexão com o servidor')
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  return (
    <AuthCtx.Provider value={{
      token:           state.token,
      user:            state.user,
      workspace:       state.workspace,
      isAuthenticated: !!state.token,
      loading,
      error,
      login,
      logout,
      register,
      clearError: () => setError(null),
    }}>
      {children}
    </AuthCtx.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthCtx)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
