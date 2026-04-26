// ─────────────────────────────────────────────────────────────────
//  store/voiceStore.jsx — DKW System v5
//  Biblioteca real de áudios do DS Voice.
//  Persiste no localStorage. Qualquer módulo pode usar os áudios.
//  Integra com Conversas (enviar áudio por conversa) e Fluxos.
// ─────────────────────────────────────────────────────────────────
import { createContext, useContext, useReducer, useEffect } from 'react'

const LS_KEY = 'dkw_voice_library_v5'

// ── Áudios iniciais de demonstração ──────────────────────────────
const LIBRARY_INICIAL = [
  {
    id: 'v1', nome: 'Boas-vindas Lead', categoria: 'abordagem',
    duracao: '0:22', transcricao: 'Olá! Aqui é da DKW, vi que você entrou em contato conosco. Quero entender melhor sua necessidade e ver como posso te ajudar. Pode me contar um pouco sobre o que está procurando?',
    voz: 'Sofia (Feminina, BR)', criadoEm: '2025-01-10', usos: 47, ativo: true,
  },
  {
    id: 'v2', nome: 'Follow-up Proposta', categoria: 'followup',
    duracao: '0:18', transcricao: 'Oi, tudo bem? Passei aqui para saber se você teve a oportunidade de analisar a proposta que enviei. Fico à disposição para tirar qualquer dúvida ou ajustar o que for preciso.',
    voz: 'Sofia (Feminina, BR)', criadoEm: '2025-01-11', usos: 31, ativo: true,
  },
  {
    id: 'v3', nome: 'Qualificação Enterprise', categoria: 'qualificacao',
    duracao: '0:28', transcricao: 'Olá! Vi que sua empresa tem um perfil que se encaixa muito bem com o que fazemos. Gostaria de agendar uma conversa rápida de 15 minutos para entender melhor os desafios do seu time e ver se faz sentido uma parceria.',
    voz: 'Ricardo (Masculino, BR)', criadoEm: '2025-01-12', usos: 19, ativo: true,
  },
  {
    id: 'v4', nome: 'Reengajamento Frio', categoria: 'reengajamento',
    duracao: '0:20', transcricao: 'Oi, sumidão! Há um tempo não falávamos. Queria saber se ainda faz sentido conversarmos sobre o projeto que discutimos. Se não for mais o momento, tudo bem também, só me avisa que fico tranquilo.',
    voz: 'Sofia (Feminina, BR)', criadoEm: '2025-01-13', usos: 12, ativo: true,
  },
  {
    id: 'v5', nome: 'Confirmação de Reunião', categoria: 'agendamento',
    duracao: '0:15', transcricao: 'Olá! Só passando para confirmar nossa reunião de amanhã. Fico no aguardo da sua confirmação. Qualquer coisa é só me chamar aqui.',
    voz: 'Ricardo (Masculino, BR)', criadoEm: '2025-01-14', usos: 28, ativo: true,
  },
  {
    id: 'v6', nome: 'Pós-venda Fechamento', categoria: 'pos-venda',
    duracao: '0:24', transcricao: 'Oi! Aqui é da DKW. Muito obrigado pela confiança em escolher a gente! Nosso time de onboarding vai entrar em contato em breve para começarmos a implementação. Qualquer dúvida pode me chamar aqui.',
    voz: 'Sofia (Feminina, BR)', criadoEm: '2025-01-15', usos: 8, ativo: true,
  },
]

const CATEGORIAS = [
  { id: 'abordagem',     label: 'Abordagem',     color: '#00FF88' },
  { id: 'followup',      label: 'Follow-up',     color: '#00d4ff' },
  { id: 'qualificacao',  label: 'Qualificação',  color: '#b47aff' },
  { id: 'reengajamento', label: 'Reengajamento', color: '#ffb547' },
  { id: 'agendamento',   label: 'Agendamento',   color: '#ff9f43' },
  { id: 'pos-venda',     label: 'Pós-venda',     color: '#ff6b9d' },
]

// ── Histórico de envios ───────────────────────────────────────────
const HISTORICO_INICIAL = [
  { id: 'h1', audioId: 'v1', audioNome: 'Boas-vindas Lead',    leadNome: 'Maria Silva',    convId: 'c1', enviadoEm: 'Hoje · 14:11',  status: 'entregue' },
  { id: 'h2', audioId: 'v2', audioNome: 'Follow-up Proposta',  leadNome: 'Carlos Rocha',   convId: 'c2', enviadoEm: 'Hoje · 11:30',  status: 'ouvido'   },
  { id: 'h3', audioId: 'v3', audioNome: 'Qualificação Enterprise', leadNome: 'Roberto Alves', convId: 'c4', enviadoEm: 'Ontem · 16:00', status: 'entregue' },
]

// ── Helpers de persistência ───────────────────────────────────────
function loadLS(key, fallback) {
  try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : fallback } catch { return fallback }
}
function saveLS(key, val) { try { localStorage.setItem(key, JSON.stringify(val)) } catch {} }

// ── Reducer ───────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case 'ADD_AUDIO':
      return { ...state, library: [action.audio, ...state.library] }
    case 'UPDATE_AUDIO':
      return { ...state, library: state.library.map(a => a.id === action.id ? { ...a, ...action.patch } : a) }
    case 'DELETE_AUDIO':
      return { ...state, library: state.library.filter(a => a.id !== action.id) }
    case 'TOGGLE_AUDIO':
      return { ...state, library: state.library.map(a => a.id === action.id ? { ...a, ativo: !a.ativo } : a) }
    case 'REGISTER_SEND':
      return {
        ...state,
        library: state.library.map(a => a.id === action.audioId ? { ...a, usos: (a.usos ?? 0) + 1 } : a),
        historico: [action.entry, ...state.historico],
      }
    default:
      return state
  }
}

// ── Context ───────────────────────────────────────────────────────
const VoiceCtx = createContext(null)

export function VoiceProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, () =>
    loadLS(LS_KEY, { library: LIBRARY_INICIAL, historico: HISTORICO_INICIAL })
  )

  useEffect(() => { saveLS(LS_KEY, state) }, [state])

  const addAudio    = (audio)        => dispatch({ type: 'ADD_AUDIO',    audio: { ...audio, id: 'v' + Date.now(), criadoEm: new Date().toLocaleDateString('pt-BR'), usos: 0, ativo: true } })
  const updateAudio = (id, patch)    => dispatch({ type: 'UPDATE_AUDIO', id, patch })
  const deleteAudio = (id)           => dispatch({ type: 'DELETE_AUDIO', id })
  const toggleAudio = (id)           => dispatch({ type: 'TOGGLE_AUDIO', id })
  const registerSend = (audioId, leadNome, convId) => {
    dispatch({
      type: 'REGISTER_SEND', audioId,
      entry: { id: 'h' + Date.now(), audioId, audioNome: state.library.find(a => a.id === audioId)?.nome ?? '—', leadNome, convId, enviadoEm: `Hoje · ${new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}`, status: 'entregue' }
    })
  }

  return (
    <VoiceCtx.Provider value={{ library: state.library, historico: state.historico, categorias: CATEGORIAS, addAudio, updateAudio, deleteAudio, toggleAudio, registerSend }}>
      {children}
    </VoiceCtx.Provider>
  )
}

export function useVoice() {
  const ctx = useContext(VoiceCtx)
  if (!ctx) throw new Error('useVoice must be inside <VoiceProvider>')
  return ctx
}

export { CATEGORIAS }
