import { createContext, useContext, useReducer, useEffect, useCallback } from 'react'

const LS_KEY_REAL = 'dkw_conversations_real_v5'
const LS_KEY_MSGS = 'dkw_mensagens_v5'
const LS_KEY_DEMO = 'dkw_demo_mode_v5'

export const DEMO_CONVERSAS = [
  { id:'c1', canal:'whatsapp', contato:'Maria Silva', empresa:'Startup Fintech X', avatar:'MS', cor:'#00FF88', online:true, naoLidas:3, preview:'Podemos agendar uma call?', hora:'14:32', tags:['Lead Quente','Proposta Enviada'], mensagens:[
    { id:1, de:'contato', texto:'Olá! Vim pelo Instagram.', hora:'14:10', status:'lido' },
    { id:2, de:'agente',  texto:'Oi Maria! Como posso ajudar?', hora:'14:12', status:'lido' },
    { id:3, de:'contato', texto:'Podemos agendar uma call?', hora:'14:32', status:'entregue' },
  ]},
  { id:'c2', canal:'email', contato:'Carlos Rocha', empresa:'Distribuidora Nacional', avatar:'CR', cor:'#00d4ff', online:false, naoLidas:1, preview:'Precisamos revisar o contrato...', hora:'13:48', tags:['Enterprise'], mensagens:[
    { id:1, de:'agente',  texto:'Segue proposta revisada.', hora:'09:00', status:'lido' },
    { id:2, de:'contato', texto:'Precisamos revisar o item 4 do contrato.', hora:'13:48', status:'entregue' },
  ]},
  { id:'c3', canal:'whatsapp', contato:'Roberto Alves', empresa:'Construtora Alfa', avatar:'RA', cor:'#ffb547', online:false, naoLidas:0, preview:'Aguardo o contrato. Obrigado!', hora:'11:02', tags:['Follow-up'], mensagens:[
    { id:1, de:'contato', texto:'Quero informações sobre o plano Enterprise.', hora:'09:30', status:'lido' },
    { id:2, de:'agente',  texto:'Vou preparar uma proposta personalizada!', hora:'09:35', status:'lido' },
    { id:3, de:'contato', texto:'Aguardo o contrato. Obrigado!', hora:'11:02', status:'lido' },
  ]},
]

export const DEMO_RT_EVENTS = {
  c1: [
    { delay:10000, tipo:'typing', duracao:2500 },
    { delay:12500, de:'contato', texto:'Quinta às 10h seria perfeito! Você consegue?' },
  ],
}

function loadLS(key, fallback) { try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : fallback } catch { return fallback } }
function saveLS(key, val) { try { localStorage.setItem(key, JSON.stringify(val)) } catch {} }
function loadDemoMode() { try { return localStorage.getItem(LS_KEY_DEMO) === 'true' } catch { return false } }
function initMsgs(convs) { return Object.fromEntries(convs.map(c => [c.id, [...c.mensagens]])) }

function reducer(state, action) {
  switch (action.type) {
    case 'SET_DEMO_MODE': return { ...state, isDemoMode: action.value, messages: action.value && Object.keys(state.messages).length === 0 ? initMsgs(DEMO_CONVERSAS) : state.messages }
    case 'ADD_REAL_CONVERSATION': return { ...state, realConversations: [action.conv, ...state.realConversations] }
    case 'ADD_MESSAGE': { const prev = state.messages[action.convId] ?? []; return { ...state, messages: { ...state.messages, [action.convId]: [...prev, action.msg] } } }
    case 'UPDATE_MESSAGE_STATUS': { const msgs = state.messages[action.convId] ?? []; return { ...state, messages: { ...state.messages, [action.convId]: msgs.map(m => m.id === action.msgId ? { ...m, status: action.status } : m) } } }
    default: return state
  }
}

const ConvCtx = createContext(null)

export function ConversationsProvider({ children }) {
  const isDemoInitial = loadDemoMode()
  const [state, dispatch] = useReducer(reducer, null, () => {
    const isDemoMode = isDemoInitial
    const realConversations = loadLS(LS_KEY_REAL, [])
    const savedMsgs = loadLS(LS_KEY_MSGS, null)
    let messages = {}
    if (savedMsgs) messages = savedMsgs
    else if (isDemoMode) messages = initMsgs(DEMO_CONVERSAS)
    return { isDemoMode, realConversations, messages }
  })

  useEffect(() => { saveLS(LS_KEY_REAL, state.realConversations); saveLS(LS_KEY_MSGS, state.messages); saveLS(LS_KEY_DEMO, String(state.isDemoMode)) }, [state.realConversations, state.messages, state.isDemoMode])

  const enableDemoMode  = useCallback(() => dispatch({ type:'SET_DEMO_MODE', value:true }),  [])
  const disableDemoMode = useCallback(() => dispatch({ type:'SET_DEMO_MODE', value:false }), [])
  const addRealConversation = useCallback((conv) => dispatch({ type:'ADD_REAL_CONVERSATION', conv }), [])
  const addMessage = useCallback((convId, msg) => dispatch({ type:'ADD_MESSAGE', convId, msg }), [])
  const updateMessageStatus = useCallback((convId, msgId, status) => dispatch({ type:'UPDATE_MESSAGE_STATUS', convId, msgId, status }), [])
  const getMessages = useCallback((convId) => state.messages[convId] ?? [], [state.messages])
  const activeConversations = state.isDemoMode ? DEMO_CONVERSAS : state.realConversations
  function resolveInboxState(hasConnectedChannel) {
    if (state.isDemoMode) return 'demo'
    if (!hasConnectedChannel) return 'no_channel'
    if (state.realConversations.length === 0) return 'empty_inbox'
    return 'has_conversations'
  }
  const value = { isDemoMode:state.isDemoMode, realConversations:state.realConversations, activeConversations, messages:state.messages, getMessages, enableDemoMode, disableDemoMode, addRealConversation, addMessage, updateMessageStatus, resolveInboxState }
  return <ConvCtx.Provider value={value}>{children}</ConvCtx.Provider>
}

export function useConversations() { const ctx = useContext(ConvCtx); if (!ctx) throw new Error('useConversations must be inside ConversationsProvider'); return ctx }
