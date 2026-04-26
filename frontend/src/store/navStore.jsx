// ─────────────────────────────────────────────────────────────────
//  store/navStore.jsx — DKW System · Navegação Cross-Módulo
//
//  Permite que qualquer módulo navegue para outro passando contexto.
//  Exemplo: Conversas → CRM com leadId, Ligações → Conversas, etc.
// ─────────────────────────────────────────────────────────────────
import { createContext, useContext, useState, useCallback } from 'react'

const NavContext = createContext(null)

export function NavigationProvider({ children, onNavigate }) {
  const [navCtx, setNavCtx] = useState({})

  // navigate(page, ctx) — navega para uma página com contexto opcional
  // ctx pode conter: { leadId, dealId, convId, callId, highlight }
  const navigate = useCallback((page, ctx = {}) => {
    setNavCtx(ctx)
    onNavigate(page)
  }, [onNavigate])

  return (
    <NavContext.Provider value={{ navigate, navCtx, setNavCtx }}>
      {children}
    </NavContext.Provider>
  )
}

// Hook para qualquer componente navegar cross-módulo
export function useNavigateTo() {
  const ctx = useContext(NavContext)
  if (!ctx) throw new Error('useNavigateTo must be inside <NavigationProvider>')
  return ctx.navigate
}

// Hook para ler o contexto de navegação atual (usado pelas páginas destino)
export function useNavCtx() {
  const ctx = useContext(NavContext)
  if (!ctx) return {}
  return ctx.navCtx
}

// Hook para limpar o contexto após consumir (evita stale context)
export function useClearNavCtx() {
  const ctx = useContext(NavContext)
  if (!ctx) return () => {}
  return () => ctx.setNavCtx({})
}
