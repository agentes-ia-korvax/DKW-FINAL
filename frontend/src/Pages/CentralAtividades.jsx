// ─────────────────────────────────────────────────────────────────
//  CentralAtividades.jsx — DKW System v5
//  v5: Checkboxes persistem no entityStore + localStorage
//      Concluir tarefa → gera evento na timeline do lead
//      Modal "Nova Atividade" funcional com escolha de lead
// ─────────────────────────────────────────────────────────────────
import { useState } from 'react'
import {
  CheckCircle2, Circle, Phone, Users, Mail,
  AlertTriangle, Plus, X, Search, Calendar,
  Clock, ArrowUpRight, MessageSquare
} from 'lucide-react'
import { useEntity, LEADS_INICIAIS } from '../store/entityStore'
import { useNavigateTo, useNavCtx, useClearNavCtx } from '../store/navStore'

const C = {
  neon:'#00FF88', cyan:'#00d4ff', amber:'#ffb547', purple:'#b47aff',
  rose:'#ff6b9d', red:'#ff6060',
  bg:'rgba(12,17,32,0.9)', border:'rgba(255,255,255,0.07)',
  t1:'#e2e8f8', t2:'#7888a8', t3:'#3e4a60',
}

const TIPO_ICON = {
  ligacao:  { icon: Phone,    color: C.neon,   label: 'Ligação'  },
  reuniao:  { icon: Users,    color: C.cyan,   label: 'Reunião'  },
  tarefa:   { icon: CheckCircle2, color: C.amber, label: 'Tarefa' },
  followup: { icon: Mail,     color: C.purple, label: 'Follow-up' },
}

const PRIORIDADE_COLOR = { urgente: C.red, alta: C.amber, normal: C.cyan }

// ── Row de atividade ──────────────────────────────────────────────
function AtividadeRow({ ativ, onToggle, concluida, navigate, highlight }) {
  const tcfg = TIPO_ICON[ativ.tipo] ?? TIPO_ICON.tarefa
  const Icon = tcfg.icon
  const isAtrasada = ativ.status === 'atrasada' && !concluida

  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 12,
      padding: '13px 16px', borderRadius: 14,
      background: highlight ? 'rgba(0,255,136,0.04)' : concluida ? 'rgba(255,255,255,0.01)' : C.bg,
      border: `1px solid ${highlight ? 'rgba(0,255,136,0.2)' : isAtrasada ? 'rgba(255,80,80,0.15)' : C.border}`,
      opacity: concluida ? 0.6 : 1, transition: 'all .18s',
    }}>
      {/* Checkbox */}
      <button
        onClick={() => onToggle(ativ.id, ativ.leadId)}
        style={{ width: 22, height: 22, borderRadius: 7, border: `1.5px solid ${concluida ? C.neon : 'rgba(255,255,255,0.15)'}`, background: concluida ? `${C.neon}20` : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, transition: 'all .2s', marginTop: 1 }}
      >
        {concluida && <CheckCircle2 size={12} color={C.neon}/>}
      </button>

      {/* Ícone do tipo */}
      <div style={{ width: 32, height: 32, borderRadius: 10, background: `${tcfg.color}12`, border: `1px solid ${tcfg.color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: tcfg.color, flexShrink: 0 }}>
        <Icon size={14}/>
      </div>

      {/* Conteúdo */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
          <span style={{ fontSize: 13.5, fontWeight: 600, color: concluida ? C.t3 : C.t1, textDecoration: concluida ? 'line-through' : 'none' }}>{ativ.titulo}</span>
          {isAtrasada && <span style={{ fontSize: 9.5, fontWeight: 700, padding: '2px 6px', borderRadius: 5, background: 'rgba(255,80,80,0.12)', color: C.red, border: '1px solid rgba(255,80,80,0.2)' }}>ATRASADA</span>}
          {ativ.prioridade === 'urgente' && !concluida && (
            <AlertTriangle size={12} color={C.red}/>
          )}
        </div>
        <div style={{ fontSize: 11.5, color: C.t2, marginBottom: 2 }}>
          {ativ.leadNome && <span>{ativ.leadNome} · </span>}
          {ativ.empresa && <span style={{ color: C.t3 }}>{ativ.empresa}</span>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 11, color: isAtrasada ? C.red : C.t3, display: 'flex', alignItems: 'center', gap: 3 }}>
            <Clock size={10}/> {ativ.data}
          </span>
          <span style={{ fontSize: 11, color: C.t3 }}>· {ativ.responsavel}</span>
          {concluida && ativ.concluidaEm && <span style={{ fontSize: 10.5, color: C.neon }}>✓ {ativ.concluidaEm}</span>}
        </div>
      </div>

      {/* Ações */}
      {!concluida && ativ.leadId && (
        <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
          <button onClick={() => navigate('conversas', { leadId: ativ.leadId })} title="Abrir Conversa"
            style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: C.neon }}>
            <MessageSquare size={12}/>
          </button>
          <button onClick={() => navigate('negocios', { dealId: ativ.leadId })} title="Abrir no CRM"
            style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: C.cyan }}>
            <ArrowUpRight size={12}/>
          </button>
        </div>
      )}
    </div>
  )
}

// ── Modal Nova Atividade ─────────────────────────────────────────
function NovaAtividadeModal({ onClose, onSave, leads, defaultLeadId }) {
  const [form, setForm] = useState({
    titulo: '', tipo: 'tarefa', leadId: defaultLeadId ?? '',
    data: 'Hoje', hora: '', responsavel: 'Você', prioridade: 'normal', notas: '',
  })
  const [errors, setErrors] = useState({})
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.titulo.trim()) e.titulo = 'Título obrigatório'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = () => {
    if (!validate()) return
    const lead = leads.find(l => l.id === form.leadId)
    onSave({
      titulo: form.titulo.trim(),
      tipo: form.tipo,
      leadId: form.leadId || null,
      leadNome: lead?.nome ?? '',
      empresa: lead?.empresa ?? '',
      data: form.hora ? `${form.data} · ${form.hora}` : form.data,
      responsavel: form.responsavel,
      prioridade: form.prioridade,
      notas: form.notas,
      status: 'pendente',
    })
    onClose()
  }

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(6,9,18,0.75)', backdropFilter: 'blur(8px)' }}/>
      <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', zIndex: 201, width: 480, background: 'rgba(10,14,26,0.99)', border: `1px solid ${C.border}`, borderRadius: 20, padding: 26 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h3 style={{ fontFamily: "'Outfit',sans-serif", fontSize: 17, fontWeight: 800, color: C.t1 }}>Nova Atividade</h3>
          <button onClick={onClose} style={{ width: 30, height: 30, borderRadius: 9, border: `1px solid ${C.border}`, background: 'transparent', color: C.t3, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><X size={14}/></button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 600, color: C.t2, display: 'block', marginBottom: 5 }}>Título *</label>
            <input value={form.titulo} onChange={e => set('titulo', e.target.value)} placeholder="Descreva a atividade..."
              style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: `1px solid ${errors.titulo ? C.red : C.border}`, borderRadius: 10, padding: '9px 12px', fontSize: 13, color: C.t1, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' }}
              onFocus={e => e.target.style.borderColor = C.neon} onBlur={e => e.target.style.borderColor = errors.titulo ? C.red : C.border}
            />
            {errors.titulo && <span style={{ fontSize: 11, color: C.red, marginTop: 3, display: 'block' }}>{errors.titulo}</span>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: C.t2, display: 'block', marginBottom: 5 }}>Tipo</label>
              <select value={form.tipo} onChange={e => set('tipo', e.target.value)}
                style={{ width: '100%', background: 'rgba(10,14,26,0.98)', border: `1px solid ${C.border}`, borderRadius: 10, padding: '9px 12px', fontSize: 13, color: C.t1, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' }}>
                <option value="ligacao">Ligação</option>
                <option value="reuniao">Reunião</option>
                <option value="tarefa">Tarefa</option>
                <option value="followup">Follow-up</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: C.t2, display: 'block', marginBottom: 5 }}>Prioridade</label>
              <select value={form.prioridade} onChange={e => set('prioridade', e.target.value)}
                style={{ width: '100%', background: 'rgba(10,14,26,0.98)', border: `1px solid ${C.border}`, borderRadius: 10, padding: '9px 12px', fontSize: 13, color: C.t1, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' }}>
                <option value="normal">Normal</option>
                <option value="alta">Alta</option>
                <option value="urgente">Urgente</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ fontSize: 11.5, fontWeight: 600, color: C.t2, display: 'block', marginBottom: 5 }}>Lead Relacionado</label>
            <select value={form.leadId} onChange={e => set('leadId', e.target.value)}
              style={{ width: '100%', background: 'rgba(10,14,26,0.98)', border: `1px solid ${C.border}`, borderRadius: 10, padding: '9px 12px', fontSize: 13, color: C.t1, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' }}>
              <option value="">— Sem lead vinculado —</option>
              {leads.map(l => <option key={l.id} value={l.id}>{l.nome} · {l.empresa}</option>)}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: C.t2, display: 'block', marginBottom: 5 }}>Data</label>
              <input value={form.data} onChange={e => set('data', e.target.value)} placeholder="Hoje, Amanhã, 30/01..."
                style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border}`, borderRadius: 10, padding: '9px 12px', fontSize: 13, color: C.t1, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' }}/>
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: C.t2, display: 'block', marginBottom: 5 }}>Horário</label>
              <input value={form.hora} onChange={e => set('hora', e.target.value)} placeholder="14:00"
                style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border}`, borderRadius: 10, padding: '9px 12px', fontSize: 13, color: C.t1, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' }}/>
            </div>
          </div>

          <div>
            <label style={{ fontSize: 11.5, fontWeight: 600, color: C.t2, display: 'block', marginBottom: 5 }}>Responsável</label>
            <input value={form.responsavel} onChange={e => set('responsavel', e.target.value)}
              style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border}`, borderRadius: 10, padding: '9px 12px', fontSize: 13, color: C.t1, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' }}/>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button onClick={onClose} style={{ flex: 1, padding: '10px', borderRadius: 12, border: `1px solid ${C.border}`, background: 'transparent', color: C.t2, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Cancelar</button>
          <button onClick={handleSave} style={{ flex: 2, padding: '10px', borderRadius: 12, border: 'none', background: `linear-gradient(135deg,${C.cyan},#0099cc)`, color: '#060912', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
            ✓ Criar Atividade
          </button>
        </div>
      </div>
    </>
  )
}

// ── Página principal ──────────────────────────────────────────────
export default function CentralAtividades() {
  const navigate       = useNavigateTo()
  const navCtx         = useNavCtx()
  const clearCtx       = useClearNavCtx()
  const { activities, metrics, leads, completeActivity, reopenActivity, addActivity } = useEntity()

  const [filter, setFilter]       = useState('todas')
  const [tipoFilter, setTipoFilter] = useState('todos')
  const [search, setSearch]         = useState('')
  const [novaModal, setNovaModal]   = useState(false)
  const [highlightLeadId]           = useState(navCtx?.leadId ?? null)

  // Highlight temporário se vier de outra página
  if (navCtx?.leadId) clearCtx()

  const toggleDone = (id, leadId) => {
    const atv = activities.find(a => a.id === id)
    if (atv?.status === 'concluida') reopenActivity(id)
    else completeActivity(id, leadId)
  }

  const filtered = activities.filter(a => {
    const isConcluida = a.status === 'concluida'
    if (filter === 'pendentes'  && isConcluida)   return false
    if (filter === 'concluidas' && !isConcluida)  return false
    if (filter === 'atrasadas'  && a.status !== 'atrasada') return false
    if (tipoFilter !== 'todos'  && a.tipo !== tipoFilter)   return false
    if (search) {
      const q = search.toLowerCase()
      if (!a.titulo.toLowerCase().includes(q) && !(a.leadNome ?? '').toLowerCase().includes(q)) return false
    }
    return true
  })

  const atrasadas  = activities.filter(a => a.status === 'atrasada')
  const pendentes  = activities.filter(a => (a.status === 'pendente' || a.status === 'atrasada'))
  const concluidas = activities.filter(a => a.status === 'concluida')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(0,212,255,0.5)', marginBottom: 4 }}>Produtividade</div>
          <h2 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '22px', fontWeight: 800, color: C.t1 }}>Central de Atividades</h2>
          <p style={{ fontSize: '13px', color: C.t2, marginTop: 3 }}>
            {pendentes.length} pendentes · {atrasadas.length > 0 ? <span style={{ color: C.red }}>{atrasadas.length} atrasadas</span> : '0 atrasadas'} · {concluidas.length} concluídas
          </p>
        </div>
        <button onClick={() => setNovaModal(true)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 14, border: 'none', cursor: 'pointer', background: `linear-gradient(135deg,${C.cyan},#0099cc)`, color: '#060912', fontSize: 13, fontWeight: 700, fontFamily: 'inherit', boxShadow: `0 4px 20px rgba(0,212,255,0.3)` }}>
          <Plus size={14}/> Nova Atividade
        </button>
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: 200, display: 'flex', alignItems: 'center', gap: 8, background: C.bg, border: `1px solid ${C.border}`, borderRadius: 12, padding: '8px 12px' }}>
          <Search size={14} color={C.t3}/>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar atividade ou lead..."
            style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontSize: 13, color: C.t1, fontFamily: 'inherit' }}/>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {[['todas','Todas'],['pendentes','Pendentes'],['atrasadas','Atrasadas'],['concluidas','Concluídas']].map(([k,l]) => (
            <button key={k} onClick={() => setFilter(k)} style={{ padding: '6px 14px', borderRadius: 9, fontSize: 11.5, fontWeight: 600, fontFamily: 'inherit', background: filter === k ? 'rgba(0,255,136,0.12)' : 'transparent', border: filter === k ? '1px solid rgba(0,255,136,0.22)' : '1px solid transparent', color: filter === k ? C.neon : C.t3, cursor: 'pointer', transition: 'all .15s', whiteSpace: 'nowrap' }}>{l}</button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 5 }}>
          {[['todos','Todos'],['ligacao','Ligação'],['reuniao','Reunião'],['tarefa','Tarefa'],['followup','Follow-up']].map(([k,l]) => (
            <button key={k} onClick={() => setTipoFilter(k)} style={{ padding: '5px 10px', borderRadius: 8, fontSize: 11, fontWeight: 600, fontFamily: 'inherit', background: tipoFilter === k ? 'rgba(255,255,255,0.07)' : 'transparent', border: `1px solid ${tipoFilter === k ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.07)'}`, color: tipoFilter === k ? C.t1 : C.t3, cursor: 'pointer', transition: 'all .15s', whiteSpace: 'nowrap' }}>{l}</button>
          ))}
        </div>
      </div>

      {/* Lista */}
      {filtered.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtered.map(a => (
            <AtividadeRow
              key={a.id} ativ={a}
              onToggle={toggleDone}
              concluida={a.status === 'concluida'}
              navigate={navigate}
              highlight={a.leadId === highlightLeadId}
            />
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '48px 24px', color: C.t3 }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>✅</div>
          <div style={{ fontSize: 14, color: C.t2 }}>Nenhuma atividade encontrada</div>
        </div>
      )}

      {/* Modal Nova Atividade */}
      {novaModal && (
        <NovaAtividadeModal
          onClose={() => setNovaModal(false)}
          onSave={(data) => addActivity(data)}
          leads={leads}
          defaultLeadId={highlightLeadId}
        />
      )}
    </div>
  )
}
