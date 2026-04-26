// ─────────────────────────────────────────────────────────────────
//  store/dealsStore.jsx  — Estado global CRM (corrigido)
// ─────────────────────────────────────────────────────────────────
import { createContext, useContext, useReducer, useEffect } from 'react'

const STORAGE_KEY = 'dkw_crm_deals_v2'

export const COLUMNS = [
  { id:'lead',       label:'Lead',             color:'#7888a8', borderColor:'rgba(120,136,168,0.25)', glowColor:'rgba(120,136,168,0.15)' },
  { id:'contato',    label:'Contato Feito',    color:'#00d4ff', borderColor:'rgba(0,212,255,0.25)',   glowColor:'rgba(0,212,255,0.1)'    },
  { id:'proposta',   label:'Proposta Enviada', color:'#ffb547', borderColor:'rgba(255,181,71,0.25)',  glowColor:'rgba(255,181,71,0.1)'   },
  { id:'negociacao', label:'Negociação',       color:'#b47aff', borderColor:'rgba(180,122,255,0.25)',glowColor:'rgba(180,122,255,0.1)'  },
  { id:'fechado',    label:'Fechado',          color:'#00FF88', borderColor:'rgba(0,255,136,0.3)',    glowColor:'rgba(0,255,136,0.12)'   },
]

export const TAG_CONFIG = {
  // ── Chaves snake_case (usadas nos deals do CRM) ───────────────────
  urgente:           { label:'Urgente',          bg:'rgba(255,80,80,0.15)',   color:'#ff6060', border:'rgba(255,80,80,0.3)'    },
  followup:          { label:'Follow-up',         bg:'rgba(255,181,71,0.15)', color:'#ffb547', border:'rgba(255,181,71,0.3)'   },
  fechado:           { label:'Fechado',           bg:'rgba(0,255,136,0.12)',  color:'#00FF88', border:'rgba(0,255,136,0.25)'   },
  demo:              { label:'Demo',              bg:'rgba(0,212,255,0.12)',  color:'#00d4ff', border:'rgba(0,212,255,0.25)'   },
  enterprise:        { label:'Enterprise',        bg:'rgba(180,122,255,0.12)',color:'#b47aff', border:'rgba(180,122,255,0.25)' },
  inbound:           { label:'Inbound',           bg:'rgba(120,136,168,0.15)',color:'#a8b4d0', border:'rgba(120,136,168,0.3)'  },
  // ── Aliases string-natural (usados nos leads do entityStore) ──────
  'Lead Quente':     { label:'Lead Quente',       bg:'rgba(255,80,80,0.15)',   color:'#ff6060', border:'rgba(255,80,80,0.3)'    },
  'Proposta Enviada':{ label:'Proposta Enviada',  bg:'rgba(255,181,71,0.15)', color:'#ffb547', border:'rgba(255,181,71,0.3)'   },
  'Fechado':         { label:'Fechado',           bg:'rgba(0,255,136,0.12)',  color:'#00FF88', border:'rgba(0,255,136,0.25)'   },
  'Novo Cliente':    { label:'Novo Cliente',      bg:'rgba(0,212,255,0.12)',  color:'#00d4ff', border:'rgba(0,212,255,0.25)'   },
  'Negociação':      { label:'Negociação',        bg:'rgba(180,122,255,0.12)',color:'#b47aff', border:'rgba(180,122,255,0.25)' },
  'Enterprise':      { label:'Enterprise',        bg:'rgba(180,122,255,0.12)',color:'#b47aff', border:'rgba(180,122,255,0.25)' },
  'Follow-up':       { label:'Follow-up',         bg:'rgba(255,181,71,0.15)', color:'#ffb547', border:'rgba(255,181,71,0.3)'   },
  'Suporte':         { label:'Suporte',           bg:'rgba(255,80,80,0.15)',  color:'#ff6060', border:'rgba(255,80,80,0.3)'    },
  'Urgente':         { label:'Urgente',           bg:'rgba(255,80,80,0.15)',  color:'#ff6060', border:'rgba(255,80,80,0.3)'    },
  'Demo':            { label:'Demo',              bg:'rgba(0,212,255,0.12)',  color:'#00d4ff', border:'rgba(0,212,255,0.25)'   },
  'Inbound':         { label:'Inbound',           bg:'rgba(120,136,168,0.15)',color:'#a8b4d0', border:'rgba(120,136,168,0.3)'  },
}

const INITIAL_DEALS = [
  { id:'d1',  columnId:'lead',      title:'Startup Fintech X',       company:'Fintech X LTDA',      value:18000, responsible:'Ana Lima',        responsibleInitials:'AL', responsibleColor:'#00d4ff', tags:['inbound','demo'],        hasWhatsapp:true,  hasCall:false, priority:'normal', createdAt:'2025-01-10', notes:'Lead captado via LinkedIn.' },
  { id:'d2',  columnId:'lead',      title:'Construtora Alfa',        company:'Alfa Engenharia S/A', value:45000, responsible:'Pedro Teixeira',   responsibleInitials:'PT', responsibleColor:'#ffb547', tags:['enterprise'],            hasWhatsapp:false, hasCall:true,  priority:'high',   createdAt:'2025-01-12', notes:'Decisão lenta, aguardar jurídico.' },
  { id:'d3',  columnId:'contato',   title:'E-commerce Moda',         company:'Trend Store',         value:9500,  responsible:'Maria Rodrigues',  responsibleInitials:'MR', responsibleColor:'#00FF88', tags:['followup'],              hasWhatsapp:true,  hasCall:false, priority:'normal', createdAt:'2025-01-08', notes:'Aguardando aprovação do diretor.' },
  { id:'d4',  columnId:'contato',   title:'Clínica Saúde+',          company:'Saúde+ Clínicas',     value:12000, responsible:'João Silva',       responsibleInitials:'JS', responsibleColor:'#b47aff', tags:['urgente','demo'],        hasWhatsapp:true,  hasCall:true,  priority:'urgent', createdAt:'2025-01-14', notes:'Urgência de implantação em 2 semanas.' },
  { id:'d5',  columnId:'proposta',  title:'Rede de Hotéis Bela Vista',company:'Bela Vista S/A',     value:62000, responsible:'Carla Ferreira',   responsibleInitials:'CF', responsibleColor:'#ff6b9d', tags:['enterprise','followup'], hasWhatsapp:false, hasCall:true,  priority:'high',   createdAt:'2025-01-05', notes:'Proposta de R$62k enviada.' },
  { id:'d6',  columnId:'proposta',  title:'Academia FitLife',        company:'FitLife Gyms',        value:7800,  responsible:'Ana Lima',         responsibleInitials:'AL', responsibleColor:'#00d4ff', tags:['inbound'],               hasWhatsapp:true,  hasCall:false, priority:'normal', createdAt:'2025-01-11', notes:'' },
  { id:'d7',  columnId:'negociacao',title:'Distribuidora Nacional',  company:'Distrib. Brasil',     value:38000, responsible:'Pedro Teixeira',   responsibleInitials:'PT', responsibleColor:'#ffb547', tags:['enterprise','urgente'],  hasWhatsapp:true,  hasCall:true,  priority:'urgent', createdAt:'2025-01-03', notes:'Desconto de 10% solicitado.' },
  { id:'d8',  columnId:'negociacao',title:'Escola Futuro Digital',   company:'Ed-Tech Futuro',      value:15500, responsible:'Maria Rodrigues',  responsibleInitials:'MR', responsibleColor:'#00FF88', tags:['demo','followup'],       hasWhatsapp:true,  hasCall:false, priority:'normal', createdAt:'2025-01-09', notes:'Contrato no jurídico.' },
  { id:'d9',  columnId:'fechado',   title:'Startup X — Onboarding', company:'Startup X',           value:28000, responsible:'João Silva',       responsibleInitials:'JS', responsibleColor:'#b47aff', tags:['fechado'],               hasWhatsapp:false, hasCall:false, priority:'normal', createdAt:'2024-12-20', notes:'Kickoff realizado.' },
  { id:'d10', columnId:'fechado',   title:'Grupo Logística Sul',     company:'Log Sul LTDA',        value:41000, responsible:'Carla Ferreira',   responsibleInitials:'CF', responsibleColor:'#ff6b9d', tags:['fechado','enterprise'],  hasWhatsapp:false, hasCall:false, priority:'normal', createdAt:'2025-01-02', notes:'Prazo de implementação: 60 dias.' },
]

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_DEAL':
      return { ...state, deals: [...state.deals, action.payload] }
    case 'UPDATE_DEAL':
      return { ...state, deals: state.deals.map(d => d.id === action.payload.id ? { ...d, ...action.payload } : d) }
    case 'DELETE_DEAL':
      return { ...state, deals: state.deals.filter(d => d.id !== action.payload) }
    // Commita o array inteiro vindo do snapshot do KanbanBoard
    case 'COMMIT_DEALS':
      return { ...state, deals: action.payload }
    default:
      return state
  }
}

function loadFromStorage() {
  try { const r = localStorage.getItem(STORAGE_KEY); if (r) return JSON.parse(r) } catch {}
  return null
}

const DealsContext = createContext(null)

export function DealsProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, () => {
    const saved = loadFromStorage()
    return { deals: saved?.deals ?? INITIAL_DEALS }
  })

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ deals: state.deals })) } catch {}
  }, [state.deals])

  return <DealsContext.Provider value={{ state, dispatch }}>{children}</DealsContext.Provider>
}

export function useDeals() {
  const ctx = useContext(DealsContext)
  if (!ctx) throw new Error('useDeals must be inside <DealsProvider>')
  const { state, dispatch } = ctx

  const dealsByColumn = COLUMNS.reduce((acc, col) => {
    acc[col.id] = state.deals.filter(d => d.columnId === col.id)
    return acc
  }, {})

  const totalPipeline = state.deals.reduce((s, d) => s + (d.value || 0), 0)

  return {
    deals: state.deals,
    dealsByColumn,
    totalPipeline,
    addDeal:    p => dispatch({ type: 'ADD_DEAL',    payload: p }),
    updateDeal: p => dispatch({ type: 'UPDATE_DEAL', payload: p }),
    deleteDeal: id => dispatch({ type: 'DELETE_DEAL', payload: id }),
    // KanbanBoard usa isso para commitar o snapshot final
    moveDeal: ({ dealId, toColumnId, overDealId, fromColumnId }) => {
      const deals = state.deals
      const moving = deals.find(d => d.id === dealId)
      if (!moving) return
      let next = deals.filter(d => d.id !== dealId)
      const updated = { ...moving, columnId: toColumnId }
      if (!overDealId) {
        next = [...next, updated]
      } else {
        const idx = next.findIndex(d => d.id === overDealId)
        next.splice(idx >= 0 ? idx : next.length, 0, updated)
      }
      dispatch({ type: 'COMMIT_DEALS', payload: next })
    },
    reorderInColumn: ({ dealId, overDealId }) => {
      const deals = state.deals
      const from = deals.findIndex(d => d.id === dealId)
      const to   = deals.findIndex(d => d.id === overDealId)
      if (from === -1 || to === -1) return
      const next = [...deals]
      const [removed] = next.splice(from, 1)
      next.splice(to, 0, removed)
      dispatch({ type: 'COMMIT_DEALS', payload: next })
    },
  }
}
