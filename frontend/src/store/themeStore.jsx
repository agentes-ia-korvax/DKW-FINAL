import { createContext, useContext, useState, useEffect, useCallback } from 'react'
const LS_KEY = 'dkw_theme_v5'
const THEMES  = ['dark', 'light']
function readLS() { try { const v = localStorage.getItem(LS_KEY); return THEMES.includes(v) ? v : 'dark' } catch { return 'dark' } }
function applyTheme(theme) { document.documentElement.setAttribute('data-theme', theme) }
const ThemeCtx = createContext(null)
export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => { const t = readLS(); applyTheme(t); return t })
  useEffect(() => { applyTheme(theme); try { localStorage.setItem(LS_KEY, theme) } catch {} }, [theme])
  const toggleTheme = useCallback(() => setThemeState(t => t === 'dark' ? 'light' : 'dark'), [])
  const setTheme = useCallback((t) => { if (THEMES.includes(t)) setThemeState(t) }, [])
  return <ThemeCtx.Provider value={{ theme, toggleTheme, setTheme, isDark: theme === 'dark' }}>{children}</ThemeCtx.Provider>
}
export function useTheme() { const ctx = useContext(ThemeCtx); if (!ctx) throw new Error('useTheme must be inside ThemeProvider'); return ctx }
export function useThemeColors() { const { theme } = useTheme(); return theme === 'light' ? LIGHT_COLORS : DARK_COLORS }
export const DARK_COLORS = { neon:'#00FF88', cyan:'#00d4ff', amber:'#ffb547', purple:'#b47aff', rose:'#ff6b9d', red:'#ff6060', bg:'#070b14', card:'rgba(12,17,32,0.85)', border:'rgba(255,255,255,0.07)', text1:'#e2e8f8', text2:'#7888a8', text3:'#3e4a60' }
export const LIGHT_COLORS = { neon:'#00a854', cyan:'#0088cc', amber:'#d48a20', purple:'#7c3aed', rose:'#db2777', red:'#dc2626', bg:'#f0f4fe', card:'rgba(255,255,255,0.95)', border:'rgba(15,23,42,0.1)', text1:'#0f172a', text2:'#475569', text3:'#94a3b8' }
