// ─────────────────────────────────────────────────────────────────
//  Contatos.jsx — DKW System v5
//  v5: Botão "Novo Contato" FUNCIONAL — modal com formulário real
//      Cria lead no entityStore (persiste no localStorage)
//      Timeline recebe evento "Lead criado"
// ─────────────────────────────────────────────────────────────────
import { useState } from 'react'
import {
  MessageSquare, Phone, ArrowUpRight, Activity,
  Search, Plus, X, User, Building, Mail,
  MapPin, Tag, ChevronDown
} from 'lucide-react'
import { useEntity, LEAD_STATUS, PIPELINE_ETAPAS, TAGS_CONFIG, formatCurrency } from '../store/entityStore'
import { useNavigateTo } from '../store/navStore'
import LeadTimeline from '../components/shared/LeadTimeline'

const C = {
  neon:'#00FF88', cyan:'#00d4ff', amber:'#ffb547', purple:'#b47aff',
  rose:'#ff6b9d', red:'#ff6060',
  bg:'rgba(12,17,32,0.9)', card:'rgba(10,14,26,0.95)',
  border:'rgba(255,255,255,0.07)', t1:'#e2e8f8', t2:'#7888a8', t3:'#3e4a60',
}

// ── Paleta de cores para avatar ──────────────────────────────────
const AVATAR_CORES = ['#00FF88','#00d4ff','#ffb547','#b47aff','#ff6b9d','#ff6060','#ff9f43']

// ── Card de lead ─────────────────────────────────────────────────
function LeadCard({ lead, onClick }) {
  const etapa  = PIPELINE_ETAPAS[lead.pipelineEtapa]
  const status = LEAD_STATUS[lead.statusLead]
  const navigate = useNavigateTo()

  return (
    <div
      onClick={onClick}
      style={{ background: C.bg, border: `1px solid ${C.border}`, borderRadius: 16, padding: '16px', cursor: 'pointer', transition: 'all .18s' }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = `${lead.cor}30`; e.currentTarget.style.background = 'rgba(15,21,37,0.95)' }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.background = C.bg }}
    >
      {/* Topo */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
        <div style={{ width: 42, height: 42, borderRadius: '50%', background: `${lead.cor}18`, border: `2px solid ${lead.cor}50`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: lead.cor, flexShrink: 0 }}>{lead.avatar}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.t1, marginBottom: 2 }}>{lead.nome}</div>
          <div style={{ fontSize: 11.5, color: C.t2 }}>{lead.cargo} · {lead.empresa}</div>
        </div>
        {lead.prioridade === 'urgente' && (
          <div style={{ fontSize: 9.5, fontWeight: 700, padding: '3px 8px', borderRadius: 6, background: 'rgba(255,80,80,0.12)', color: C.red, border: '1px solid rgba(255,80,80,0.2)', flexShrink: 0 }}>URGENTE</div>
        )}
      </div>

      {/* Tags */}
      {lead.tags?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 10 }}>
          {lead.tags.slice(0, 3).map(t => {
            const cfg = TAGS_CONFIG[t] ?? {}
            return (
              <span key={t} style={{ fontSize: 10, fontWeight: 600, padding: '2px 7px', borderRadius: 5, background: cfg.bg ?? 'rgba(255,255,255,0.05)', color: cfg.color ?? C.t2, border: `1px solid ${cfg.border ?? 'rgba(255,255,255,0.1)'}` }}>{t}</span>
            )
          })}
          {lead.tags.length > 3 && <span style={{ fontSize: 10, color: C.t3 }}>+{lead.tags.length - 3}</span>}
        </div>
      )}

      {/* Métricas */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: C.t1 }}>{formatCurrency(lead.dealValue)}</div>
          <div style={{ fontSize: 10.5, color: etapa?.color ?? C.t2, marginTop: 1 }}>{etapa?.label ?? '—'}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 11, color: C.t2 }}>{lead.ultimaInteracao ?? '—'}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'flex-end', marginTop: 3 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: status?.dot ?? C.t3 }}/>
            <span style={{ fontSize: 10.5, color: status?.color ?? C.t2 }}>{status?.label ?? lead.statusLead}</span>
          </div>
        </div>
      </div>

      {/* Ações */}
      <div style={{ display: 'flex', gap: 6 }}>
        {lead.convId && (
          <button onClick={e => { e.stopPropagation(); navigate('conversas', { convId: lead.convId }) }} style={{ flex: 1, padding: '6px 4px', borderRadius: 9, background: 'rgba(0,255,136,0.07)', border: '1px solid rgba(0,255,136,0.18)', color: C.neon, fontSize: 10.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            <MessageSquare size={11}/> Chat
          </button>
        )}
        <button onClick={e => { e.stopPropagation(); navigate('ligacoes', { leadId: lead.id }) }} style={{ flex: 1, padding: '6px 4px', borderRadius: 9, background: 'rgba(0,212,255,0.07)', border: '1px solid rgba(0,212,255,0.18)', color: C.cyan, fontSize: 10.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <Phone size={11}/> Ligar
        </button>
        <button onClick={e => { e.stopPropagation(); navigate('negocios', { dealId: lead.dealId }) }} style={{ flex: 1, padding: '6px 4px', borderRadius: 9, background: 'rgba(255,181,71,0.07)', border: '1px solid rgba(255,181,71,0.18)', color: C.amber, fontSize: 10.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <ArrowUpRight size={11}/> CRM
        </button>
        <button onClick={e => { e.stopPropagation(); navigate('central_atividades', { leadId: lead.id }) }} style={{ flex: 1, padding: '6px 4px', borderRadius: 9, background: 'rgba(180,122,255,0.07)', border: '1px solid rgba(180,122,255,0.18)', color: C.purple, fontSize: 10.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <Activity size={11}/> Tarefa
        </button>
      </div>
    </div>
  )
}

// ── Modal de detalhe ────────────────────────────────────────────
function LeadDetailModal({ lead, onClose }) {
  const navigate = useNavigateTo()
  const { getTimeline } = useEntity()
  const [tab, setTab] = useState('info')
  const timeline = getTimeline(lead.id)

  if (!lead) return null

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(6,9,18,0.75)', backdropFilter: 'blur(8px)' }}/>
      <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', zIndex: 201, width: 520, maxHeight: '80vh', overflowY: 'auto', background: 'rgba(10,14,26,0.98)', border: `1px solid ${C.border}`, borderRadius: 20, padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 48, height: 48, borderRadius: '50%', background: `${lead.cor}18`, border: `2px solid ${lead.cor}50`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 700, color: lead.cor }}>{lead.avatar}</div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: C.t1 }}>{lead.nome}</div>
              <div style={{ fontSize: 12, color: C.t2 }}>{lead.cargo} · {lead.empresa}</div>
            </div>
          </div>
          <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 8, border: `1px solid ${C.border}`, background: 'transparent', color: C.t3, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><X size={14}/></button>
        </div>
        <div style={{ display: 'flex', borderBottom: `1px solid ${C.border}`, marginBottom: 16 }}>
          {[['info','Informações'],['timeline','Timeline']].map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} style={{ flex: 1, padding: '9px 6px', fontSize: '11px', fontWeight: 600, fontFamily: 'inherit', background: 'transparent', border: 'none', cursor: 'pointer', color: tab === k ? C.neon : C.t3, borderBottom: tab === k ? `2px solid ${C.neon}` : '2px solid transparent', transition: 'all .15s' }}>{l}</button>
          ))}
        </div>
        {tab === 'info' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              ['Email', lead.email], ['Telefone', lead.telefone],
              ['Cidade', lead.cidade], ['Origem', lead.origem],
              ['Responsável', lead.responsavel], ['Notas', lead.notas],
            ].map(([k, v]) => v ? (
              <div key={k} style={{ display: 'flex', gap: 12 }}>
                <span style={{ fontSize: 11.5, fontWeight: 600, color: C.t3, width: 80, flexShrink: 0, paddingTop: 1 }}>{k}</span>
                <span style={{ fontSize: 12.5, color: C.t1 }}>{v}</span>
              </div>
            ) : null)}
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              {lead.convId && <button onClick={() => { onClose(); navigate('conversas', { convId: lead.convId }) }} style={{ flex: 1, padding: '8px', borderRadius: 10, background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.2)', color: C.neon, fontSize: 11.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>💬 Chat</button>}
              <button onClick={() => { onClose(); navigate('ligacoes', { leadId: lead.id }) }} style={{ flex: 1, padding: '8px', borderRadius: 10, background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.2)', color: C.cyan, fontSize: 11.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>📞 Ligar</button>
              <button onClick={() => { onClose(); navigate('negocios', { dealId: lead.dealId }) }} style={{ flex: 1, padding: '8px', borderRadius: 10, background: 'rgba(255,181,71,0.08)', border: '1px solid rgba(255,181,71,0.2)', color: C.amber, fontSize: 11.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>📊 CRM</button>
            </div>
          </div>
        )}
        {tab === 'timeline' && (
          <LeadTimeline events={timeline}/>
        )}
      </div>
    </>
  )
}

// ── Modal Novo Contato (FUNCIONAL) ─────────────────────────────
function NovoContatoModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    nome: '', empresa: '', cargo: '', email: '', telefone: '',
    cidade: '', origem: 'Manual', canal: 'whatsapp',
    dealValue: '', statusLead: 'frio', pipelineEtapa: 'lead',
    notas: '', tags: [], prioridade: 'normal',
  })
  const [errors, setErrors] = useState({})

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.nome.trim())    e.nome    = 'Nome obrigatório'
    if (!form.empresa.trim()) e.empresa = 'Empresa obrigatória'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = () => {
    if (!validate()) return
    const initials = form.nome.trim().split(' ').slice(0, 2).map(w => w[0]?.toUpperCase() ?? '').join('')
    const cor = AVATAR_CORES[Math.floor(Math.random() * AVATAR_CORES.length)]
    onSave({
      nome: form.nome.trim(), empresa: form.empresa.trim(),
      cargo: form.cargo.trim(), email: form.email.trim(),
      telefone: form.telefone.trim(), cidade: form.cidade.trim(),
      origem: form.origem, canal: form.canal,
      dealValue: form.dealValue ? Number(form.dealValue) : 0,
      statusLead: form.statusLead, pipelineEtapa: form.pipelineEtapa,
      notas: form.notas.trim(), tags: form.tags,
      prioridade: form.prioridade,
      avatar: initials, cor,
      responsavel: 'Você', responsavelIni: 'VC', responsavelCor: C.neon,
      temperatura: 30, ultimaInteracao: `Hoje · ${new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}`,
    })
    onClose()
  }

  const Field = ({ label, k, type = 'text', placeholder, required }) => (
    <div>
      <label style={{ fontSize: 11.5, fontWeight: 600, color: C.t2, display: 'block', marginBottom: 5 }}>{label}{required && ' *'}</label>
      <input
        type={type} value={form[k]} onChange={e => set(k, e.target.value)}
        placeholder={placeholder}
        style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: `1px solid ${errors[k] ? C.red : C.border}`, borderRadius: 10, padding: '9px 12px', fontSize: 13, color: C.t1, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' }}
        onFocus={e => e.target.style.borderColor = C.neon}
        onBlur={e => e.target.style.borderColor = errors[k] ? C.red : C.border}
      />
      {errors[k] && <span style={{ fontSize: 11, color: C.red, marginTop: 3, display: 'block' }}>{errors[k]}</span>}
    </div>
  )

  const Select = ({ label, k, options }) => (
    <div>
      <label style={{ fontSize: 11.5, fontWeight: 600, color: C.t2, display: 'block', marginBottom: 5 }}>{label}</label>
      <select value={form[k]} onChange={e => set(k, e.target.value)}
        style={{ width: '100%', background: 'rgba(10,14,26,0.98)', border: `1px solid ${C.border}`, borderRadius: 10, padding: '9px 12px', fontSize: 13, color: C.t1, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', cursor: 'pointer' }}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  )

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(6,9,18,0.75)', backdropFilter: 'blur(8px)' }}/>
      <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', zIndex: 201, width: 540, maxHeight: '85vh', overflowY: 'auto', background: 'rgba(10,14,26,0.99)', border: `1px solid ${C.border}`, borderRadius: 20, padding: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
          <div>
            <div style={{ fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'rgba(0,255,136,0.5)', marginBottom: 3 }}>CRM</div>
            <h3 style={{ fontFamily: "'Outfit',sans-serif", fontSize: 18, fontWeight: 800, color: C.t1 }}>Novo Contato</h3>
          </div>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 10, border: `1px solid ${C.border}`, background: 'transparent', color: C.t3, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><X size={15}/></button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Nome" k="nome" placeholder="Nome completo" required/>
            <Field label="Empresa" k="empresa" placeholder="Razão social" required/>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Cargo" k="cargo" placeholder="CEO, Diretor, Gerente..."/>
            <Field label="Email" k="email" type="email" placeholder="email@empresa.com"/>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Telefone" k="telefone" placeholder="(11) 9 9999-0000"/>
            <Field label="Cidade" k="cidade" placeholder="São Paulo, SP"/>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <Select label="Origem" k="origem" options={[
              ['Manual','Manual'],['Instagram','Instagram'],['LinkedIn','LinkedIn'],
              ['Google Ads','Google Ads'],['Indicação','Indicação'],['Evento','Evento'],['Outbound','Outbound'],
            ]}/>
            <Select label="Canal" k="canal" options={[
              ['whatsapp','WhatsApp'],['email','E-mail'],['instagram','Instagram'],['telefone','Telefone'],
            ]}/>
            <Select label="Etapa" k="pipelineEtapa" options={[
              ['lead','Lead'],['contato','Contato Feito'],['proposta','Proposta'],['negociacao','Negociação'],['fechado','Fechado'],
            ]}/>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Valor do Negócio (R$)" k="dealValue" type="number" placeholder="0,00"/>
            <Select label="Prioridade" k="prioridade" options={[
              ['normal','Normal'],['alta','Alta'],['urgente','Urgente'],
            ]}/>
          </div>
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 600, color: C.t2, display: 'block', marginBottom: 5 }}>Notas</label>
            <textarea value={form.notas} onChange={e => set('notas', e.target.value)} rows={3}
              placeholder="Observações sobre este contato..."
              style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border}`, borderRadius: 10, padding: '9px 12px', fontSize: 13, color: C.t1, fontFamily: 'inherit', outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
              onFocus={e => e.target.style.borderColor = C.neon}
              onBlur={e => e.target.style.borderColor = C.border}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
          <button onClick={onClose} style={{ flex: 1, padding: '11px', borderRadius: 12, border: `1px solid ${C.border}`, background: 'transparent', color: C.t2, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Cancelar</button>
          <button onClick={handleSave} style={{ flex: 2, padding: '11px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#00FF88,#00d4aa)', color: '#060912', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 16px rgba(0,255,136,0.3)' }}>
            ✓ Criar Contato
          </button>
        </div>
      </div>
    </>
  )
}

// ── Página principal ──────────────────────────────────────────────
export default function Contatos() {
  const { leads, metrics, addLead } = useEntity()
  const [busca, setBusca]               = useState('')
  const [statusFiltro, setStatusFiltro] = useState('todos')
  const [etapaFiltro, setEtapaFiltro]   = useState('todos')
  const [selectedLead, setSelectedLead] = useState(null)
  const [novoModal, setNovoModal]       = useState(false)

  const quentes  = leads.filter(l => l.statusLead === 'quente').length
  const urgentes = leads.filter(l => l.prioridade === 'urgente').length
  const totalValor = leads.reduce((s, l) => s + (l.dealValue ?? 0), 0)

  const filtrados = leads.filter(l => {
    if (statusFiltro !== 'todos' && l.statusLead !== statusFiltro) return false
    if (etapaFiltro  !== 'todos' && l.pipelineEtapa !== etapaFiltro) return false
    if (busca) {
      const q = busca.toLowerCase()
      if (!l.nome.toLowerCase().includes(q) && !l.empresa.toLowerCase().includes(q) && !(l.email ?? '').toLowerCase().includes(q)) return false
    }
    return true
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(0,255,136,0.5)', marginBottom: 4 }}>CRM</div>
          <h2 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '22px', fontWeight: 800, color: C.t1 }}>Contatos</h2>
          <p style={{ fontSize: '13px', color: C.t2, marginTop: 3 }}>{leads.length} leads · Pipeline de {formatCurrency(totalValor)}</p>
        </div>
        <button
          onClick={() => setNovoModal(true)}
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: '14px', border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg,#00FF88,#00d4aa)', color: '#060912', fontSize: '13px', fontWeight: 700, fontFamily: 'inherit', boxShadow: '0 4px 20px rgba(0,255,136,0.35)', transition: 'all .15s' }}
          onMouseEnter={e => e.currentTarget.style.boxShadow = '0 6px 28px rgba(0,255,136,0.5)'}
          onMouseLeave={e => e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,255,136,0.35)'}
        >
          <Plus size={14}/> Novo Contato
        </button>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
        {[
          { label: 'Total',      value: leads.length,  color: C.t2,    icon: '👥' },
          { label: 'Quentes',    value: quentes,        color: C.neon,  icon: '🔥' },
          { label: 'Urgentes',   value: urgentes,       color: C.red,   icon: '⚠️' },
          { label: 'Pipeline',   value: formatCurrency(totalValor), color: C.amber, icon: '💰' },
        ].map(k => (
          <div key={k.label} style={{ background: C.bg, border: `1px solid ${C.border}`, borderRadius: 14, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 20 }}>{k.icon}</span>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: k.color, fontFamily: "'Outfit',sans-serif" }}>{k.value}</div>
              <div style={{ fontSize: 11, color: C.t3 }}>{k.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200, display: 'flex', alignItems: 'center', gap: 8, background: C.bg, border: `1px solid ${C.border}`, borderRadius: 12, padding: '8px 12px' }}>
          <Search size={14} color={C.t3}/>
          <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar contato ou empresa..."
            style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontSize: 13, color: C.t1, fontFamily: 'inherit' }}/>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {[['todos','Todos'],['quente','Quentes'],['frio','Frios'],['fechado','Fechados']].map(([k,l]) => (
            <button key={k} onClick={() => setStatusFiltro(k)} style={{ padding: '6px 12px', borderRadius: 9, fontSize: 11, fontWeight: 600, fontFamily: 'inherit', background: statusFiltro === k ? 'rgba(0,255,136,0.1)' : 'transparent', border: `1px solid ${statusFiltro === k ? 'rgba(0,255,136,0.25)' : C.border}`, color: statusFiltro === k ? C.neon : C.t3, cursor: 'pointer', transition: 'all .15s', whiteSpace: 'nowrap' }}>{l}</button>
          ))}
        </div>
      </div>

      {/* Grid de leads */}
      {filtrados.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12 }}>
          {filtrados.map(lead => (
            <LeadCard key={lead.id} lead={lead} onClick={() => setSelectedLead(lead)}/>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '48px 24px', color: C.t3 }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>👤</div>
          <div style={{ fontSize: 14, color: C.t2, marginBottom: 6 }}>Nenhum contato encontrado</div>
          <div style={{ fontSize: 12 }}>{busca ? 'Tente outros termos de busca' : 'Clique em "Novo Contato" para começar'}</div>
        </div>
      )}

      {/* Modais */}
      {selectedLead && (
        <LeadDetailModal lead={selectedLead} onClose={() => setSelectedLead(null)}/>
      )}
      {novoModal && (
        <NovoContatoModal
          onClose={() => setNovoModal(false)}
          onSave={(data) => addLead(data)}
        />
      )}
    </div>
  )
}
