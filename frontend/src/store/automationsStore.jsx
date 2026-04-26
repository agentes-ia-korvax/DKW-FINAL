// ─────────────────────────────────────────────────────────────────
//  store/automationsStore.jsx — DKW System · Estado Global de Automações
//
//  Responsabilidades:
//    • Provedor de estado via Context API (padrão do projeto)
//    • Persistência automática no localStorage
//    • CRUD completo de Automações e seus Nós/Conexões
//    • Toggle de ativação por fluxo
// ─────────────────────────────────────────────────────────────────
import { createContext, useContext, useReducer, useEffect } from 'react'

const STORAGE_KEY = 'dkw_automations_v1'

// ── Tipos de nós disponíveis na paleta ────────────────────────────
export const NODE_TYPES = {
  // GATILHOS (verde)
  nova_mensagem:    { category: 'trigger', label: 'Nova Mensagem',     icon: 'MessageSquare', color: '#00FF88', glow: 'rgba(0,255,136,0.3)' },
  tag_aplicada:     { category: 'trigger', label: 'Tag Aplicada',      icon: 'Tag',           color: '#00FF88', glow: 'rgba(0,255,136,0.3)' },
  compra_realizada: { category: 'trigger', label: 'Compra Realizada',  icon: 'ShoppingCart',  color: '#00FF88', glow: 'rgba(0,255,136,0.3)' },
  // AÇÕES (azul)
  enviar_whatsapp:  { category: 'action',  label: 'Enviar WhatsApp',   icon: 'MessageCircle', color: '#00d4ff', glow: 'rgba(0,212,255,0.3)' },
  mover_crm:        { category: 'action',  label: 'Mover Card no CRM', icon: 'Kanban',        color: '#00d4ff', glow: 'rgba(0,212,255,0.3)' },
  notificar_equipe: { category: 'action',  label: 'Notificar Equipe',  icon: 'BellRing',      color: '#00d4ff', glow: 'rgba(0,212,255,0.3)' },
  // LÓGICA (laranja)
  condicao:         { category: 'logic',   label: 'Condição Se/Então', icon: 'GitBranch',     color: '#ff9f43', glow: 'rgba(255,159,67,0.3)' },
  aguardar:         { category: 'logic',   label: 'Aguardar Tempo',    icon: 'Timer',         color: '#ff9f43', glow: 'rgba(255,159,67,0.3)' },
}

// ── Dados iniciais de demonstração ────────────────────────────────
const INITIAL_AUTOMATIONS = [
  {
    id: 'auto_1',
    name: 'Boas-vindas ao Lead',
    description: 'Envia mensagem de boas-vindas quando nova mensagem chega',
    active: true,
    createdAt: '2025-01-10',
    runs: 1247,
    nodes: [
      { id: 'n1', type: 'nova_mensagem',   x: 120, y: 180, config: { keyword: '' } },
      { id: 'n2', type: 'enviar_whatsapp', x: 420, y: 180, config: { message: 'Olá! Seja bem-vindo(a). Em breve um especialista entrará em contato.' } },
      { id: 'n3', type: 'mover_crm',       x: 720, y: 180, config: { column: 'contato' } },
    ],
    edges: [
      { id: 'e1', source: 'n1', target: 'n2' },
      { id: 'e2', source: 'n2', target: 'n3' },
    ],
  },
  {
    id: 'auto_2',
    name: 'Follow-up Pós-Proposta',
    description: 'Aguarda 2 dias e notifica equipe se sem resposta',
    active: true,
    createdAt: '2025-01-14',
    runs: 348,
    nodes: [
      { id: 'n1', type: 'tag_aplicada',    x: 120, y: 180, config: { tag: 'proposta' } },
      { id: 'n2', type: 'aguardar',        x: 420, y: 180, config: { days: 2, hours: 0 } },
      { id: 'n3', type: 'condicao',        x: 720, y: 180, config: { condition: 'sem_resposta' } },
      { id: 'n4', type: 'notificar_equipe',x: 1020, y: 80,  config: { message: 'Lead sem resposta após proposta!' } },
      { id: 'n5', type: 'enviar_whatsapp', x: 1020, y: 280, config: { message: 'Oi! Ficou com alguma dúvida sobre nossa proposta?' } },
    ],
    edges: [
      { id: 'e1', source: 'n1', target: 'n2' },
      { id: 'e2', source: 'n2', target: 'n3' },
      { id: 'e3', source: 'n3', target: 'n4' },
      { id: 'e4', source: 'n3', target: 'n5' },
    ],
  },
  {
    id: 'auto_3',
    name: 'Confirmação de Compra',
    description: 'Dispara mensagem de confirmação e move o card para Fechado',
    active: false,
    createdAt: '2025-01-16',
    runs: 89,
    nodes: [
      { id: 'n1', type: 'compra_realizada',x: 120, y: 180, config: {} },
      { id: 'n2', type: 'enviar_whatsapp', x: 420, y: 180, config: { message: 'Compra confirmada! Obrigado pela confiança 🎉' } },
      { id: 'n3', type: 'mover_crm',       x: 720, y: 180, config: { column: 'fechado' } },
    ],
    edges: [
      { id: 'e1', source: 'n1', target: 'n2' },
      { id: 'e2', source: 'n2', target: 'n3' },
    ],
  },
]

// ── Reducer ───────────────────────────────────────────────────────
function automationsReducer(state, action) {
  switch (action.type) {

    case 'ADD_AUTOMATION':
      return { ...state, automations: [...state.automations, action.payload] }

    case 'UPDATE_AUTOMATION':
      return {
        ...state,
        automations: state.automations.map(a =>
          a.id === action.payload.id ? { ...a, ...action.payload } : a
        ),
      }

    case 'DELETE_AUTOMATION':
      return { ...state, automations: state.automations.filter(a => a.id !== action.payload) }

    case 'TOGGLE_AUTOMATION':
      return {
        ...state,
        automations: state.automations.map(a =>
          a.id === action.payload ? { ...a, active: !a.active } : a
        ),
      }

    case 'SET_ACTIVE_AUTOMATION':
      return { ...state, activeAutomationId: action.payload }

    case 'UPDATE_NODES': {
      const { automationId, nodes } = action.payload
      return {
        ...state,
        automations: state.automations.map(a =>
          a.id === automationId ? { ...a, nodes } : a
        ),
      }
    }

    case 'UPDATE_EDGES': {
      const { automationId, edges } = action.payload
      return {
        ...state,
        automations: state.automations.map(a =>
          a.id === automationId ? { ...a, edges } : a
        ),
      }
    }

    case 'ADD_NODE': {
      const { automationId, node } = action.payload
      return {
        ...state,
        automations: state.automations.map(a =>
          a.id === automationId
            ? { ...a, nodes: [...a.nodes, node] }
            : a
        ),
      }
    }

    case 'UPDATE_NODE_CONFIG': {
      const { automationId, nodeId, config } = action.payload
      return {
        ...state,
        automations: state.automations.map(a =>
          a.id === automationId
            ? { ...a, nodes: a.nodes.map(n => n.id === nodeId ? { ...n, config } : n) }
            : a
        ),
      }
    }

    case 'UPDATE_NODE_POSITION': {
      const { automationId, nodeId, x, y } = action.payload
      return {
        ...state,
        automations: state.automations.map(a =>
          a.id === automationId
            ? { ...a, nodes: a.nodes.map(n => n.id === nodeId ? { ...n, x, y } : n) }
            : a
        ),
      }
    }

    case 'DELETE_NODE': {
      const { automationId, nodeId } = action.payload
      return {
        ...state,
        automations: state.automations.map(a =>
          a.id === automationId
            ? {
                ...a,
                nodes: a.nodes.filter(n => n.id !== nodeId),
                edges: a.edges.filter(e => e.source !== nodeId && e.target !== nodeId),
              }
            : a
        ),
      }
    }

    case 'ADD_EDGE': {
      const { automationId, edge } = action.payload
      return {
        ...state,
        automations: state.automations.map(a =>
          a.id === automationId
            ? { ...a, edges: [...a.edges.filter(e => e.source !== edge.source || e.target !== edge.target), edge] }
            : a
        ),
      }
    }

    case 'DELETE_EDGE': {
      const { automationId, edgeId } = action.payload
      return {
        ...state,
        automations: state.automations.map(a =>
          a.id === automationId
            ? { ...a, edges: a.edges.filter(e => e.id !== edgeId) }
            : a
        ),
      }
    }

    default:
      return state
  }
}

// ── Persistência ──────────────────────────────────────────────────
function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) { /* ignora */ }
  return null
}

function buildInitialState() {
  const saved = loadFromStorage()
  return {
    automations: saved?.automations ?? INITIAL_AUTOMATIONS,
    activeAutomationId: null,
  }
}

// ── Context ───────────────────────────────────────────────────────
const AutomationsContext = createContext(null)

export function AutomationsProvider({ children }) {
  const [state, dispatch] = useReducer(automationsReducer, null, buildInitialState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ automations: state.automations }))
    } catch (e) { /* quota exceeded */ }
  }, [state.automations])

  return (
    <AutomationsContext.Provider value={{ state, dispatch }}>
      {children}
    </AutomationsContext.Provider>
  )
}

// ── Hook público ──────────────────────────────────────────────────
export function useAutomations() {
  const ctx = useContext(AutomationsContext)
  if (!ctx) throw new Error('useAutomations must be used inside <AutomationsProvider>')

  const { state, dispatch } = ctx

  const activeAutomation = state.automations.find(a => a.id === state.activeAutomationId) ?? null

  return {
    automations: state.automations,
    activeAutomation,
    activeAutomationId: state.activeAutomationId,

    addAutomation:    (a) => dispatch({ type: 'ADD_AUTOMATION',    payload: a }),
    updateAutomation: (a) => dispatch({ type: 'UPDATE_AUTOMATION', payload: a }),
    deleteAutomation: (id) => dispatch({ type: 'DELETE_AUTOMATION', payload: id }),
    toggleAutomation: (id) => dispatch({ type: 'TOGGLE_AUTOMATION', payload: id }),
    setActiveAutomation: (id) => dispatch({ type: 'SET_ACTIVE_AUTOMATION', payload: id }),

    addNode:     (automationId, node)        => dispatch({ type: 'ADD_NODE',     payload: { automationId, node } }),
    updateNodeConfig: (automationId, nodeId, config) =>
      dispatch({ type: 'UPDATE_NODE_CONFIG', payload: { automationId, nodeId, config } }),
    updateNodePosition: (automationId, nodeId, x, y) =>
      dispatch({ type: 'UPDATE_NODE_POSITION', payload: { automationId, nodeId, x, y } }),
    deleteNode:  (automationId, nodeId)      => dispatch({ type: 'DELETE_NODE',  payload: { automationId, nodeId } }),

    addEdge:     (automationId, edge)        => dispatch({ type: 'ADD_EDGE',     payload: { automationId, edge } }),
    deleteEdge:  (automationId, edgeId)      => dispatch({ type: 'DELETE_EDGE',  payload: { automationId, edgeId } }),
  }
}
