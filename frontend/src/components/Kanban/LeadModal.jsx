// ─────────────────────────────────────────────────────────────────
//  components/Kanban/LeadModal.jsx — Modal de Criação/Edição
//
//  Features:
//    • Glassmorphism overlay com blur
//    • Formulário completo (título, empresa, valor, responsável,
//      tags, indicadores, notas, prioridade)
//    • Modo CREATE e EDIT detectados pelo prop `deal`
//    • Confirmação antes de excluir
// ─────────────────────────────────────────────────────────────────
import { useState, useEffect, useCallback } from 'react'
import { X, Trash2, Save, Plus, AlertTriangle, MessageSquare, Phone, Activity, ExternalLink } from 'lucide-react'
import { TAG_CONFIG, COLUMNS } from '../../store/dealsStore'
import { useDeals } from '../../store/dealsStore'
import { getLeadByDealId, formatCurrency } from '../../store/entityStore'
import { useNavigateTo } from '../../store/navStore'
import LeadTimeline from '../shared/LeadTimeline'

// ── helpers ────────────────────────────────────────────────────────
function generateId() {
  return 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

const RESPONSIBLE_OPTIONS = [
  { name: 'Ana Lima',         initials: 'AL', color: '#00d4ff' },
  { name: 'Pedro Teixeira',   initials: 'PT', color: '#ffb547' },
  { name: 'Maria Rodrigues',  initials: 'MR', color: '#00FF88' },
  { name: 'João Silva',       initials: 'JS', color: '#b47aff' },
  { name: 'Carla Ferreira',   initials: 'CF', color: '#ff6b9d' },
]

const PRIORITY_OPTIONS = [
  { value: 'normal', label: 'Normal',  color: '#7888a8' },
  { value: 'high',   label: 'Alta',    color: '#ffb547' },
  { value: 'urgent', label: 'Urgente', color: '#ff6060' },
]

// Tags disponíveis para seleção no formulário — apenas as chaves snake_case do CRM
const ALL_TAGS = ['urgente','followup','fechado','demo','enterprise','inbound']

// ── Input styled ───────────────────────────────────────────────────
function Field({ label, children }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: 'rgba(168,180,208,0.6)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>
        {label}
      </label>
      {children}
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '9px 12px', borderRadius: '10px',
  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
  color: '#e2e8f8', fontSize: '13px', outline: 'none',
  transition: 'border-color 150ms',
  fontFamily: 'inherit',
}

function StyledInput({ value, onChange, placeholder, type = 'text', onFocus, onBlur }) {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      style={inputStyle}
      onFocus={e => { e.target.style.borderColor = 'rgba(0,255,136,0.4)'; onFocus?.() }}
      onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; onBlur?.() }}
    />
  )
}

// ── Main Modal ────────────────────────────────────────────────────
export default function LeadModal({ deal, defaultColumnId, onClose }) {
  const { addDeal, updateDeal, deleteDeal } = useDeals()
  const navigate   = useNavigateTo()
  const isEditing  = !!deal

  // Lead vinculado via entityStore (para mostrar timeline + ações cruzadas)
  const leadVinculado = deal?.id ? getLeadByDealId(deal.id) : null

  // Tab ativa no modal: 'form' | 'timeline'
  const [modalTab, setModalTab] = useState('form')

  // ── Form state ───────────────────────────────────────────────────
  const [form, setForm] = useState({
    title:               deal?.title        ?? '',
    company:             deal?.company      ?? '',
    value:               deal?.value        ?? '',
    columnId:            deal?.columnId     ?? defaultColumnId ?? 'lead',
    responsible:         deal?.responsible  ?? RESPONSIBLE_OPTIONS[0].name,
    responsibleInitials: deal?.responsibleInitials ?? RESPONSIBLE_OPTIONS[0].initials,
    responsibleColor:    deal?.responsibleColor    ?? RESPONSIBLE_OPTIONS[0].color,
    tags:                deal?.tags         ?? [],
    hasWhatsapp:         deal?.hasWhatsapp  ?? false,
    hasCall:             deal?.hasCall      ?? false,
    priority:            deal?.priority     ?? 'normal',
    notes:               deal?.notes        ?? '',
  })
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [errors, setErrors] = useState({})

  // Fechar com Escape
  useEffect(() => {
    const handleKey = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  const set = (key, value) => setForm(f => ({ ...f, [key]: value }))

  const toggleTag = tagId => {
    set('tags', form.tags.includes(tagId)
      ? form.tags.filter(t => t !== tagId)
      : [...form.tags, tagId]
    )
  }

  const selectResponsible = person => {
    set('responsible', person.name)
    set('responsibleInitials', person.initials)
    set('responsibleColor', person.color)
  }

  const validate = () => {
    const e = {}
    if (!form.title.trim()) e.title = 'Campo obrigatório'
    if (!form.company.trim()) e.company = 'Campo obrigatório'
    if (!form.value || Number(form.value) <= 0) e.value = 'Valor inválido'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = () => {
    if (!validate()) return
    const payload = {
      ...form,
      value: Number(form.value),
      id: deal?.id ?? generateId(),
      createdAt: deal?.createdAt ?? new Date().toISOString().split('T')[0],
    }
    isEditing ? updateDeal(payload) : addDeal(payload)
    onClose()
  }

  const handleDelete = () => {
    deleteDeal(deal.id)
    onClose()
  }

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'rgba(6,9,18,0.75)', backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          animation: 'fadeInOverlay 150ms ease-out',
        }}
      />

      {/* Modal */}
      <div
        style={{
          position: 'fixed', inset: 0, zIndex: 1001,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '20px', pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: '100%', maxWidth: '540px', maxHeight: '90vh',
            background: 'rgba(11,16,28,0.97)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '24px',
            boxShadow: '0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(0,255,136,0.08), inset 0 1px 0 rgba(255,255,255,0.07)',
            backdropFilter: 'blur(24px)',
            display: 'flex', flexDirection: 'column',
            pointerEvents: 'auto',
            animation: 'slideUpModal 200ms cubic-bezier(0.2,0,0,1)',
            overflowY: 'auto',
          }}
        >
          {/* Header */}
          <div style={{
            padding: '20px 24px 0', borderBottom: '1px solid rgba(255,255,255,0.07)',
            position: 'sticky', top: 0, background: 'rgba(11,16,28,0.97)', zIndex: 1,
          }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
              <div>
                <div style={{
                  fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.18em',
                  textTransform: 'uppercase', color: 'rgba(0,255,136,0.6)', marginBottom: 4,
                }}>
                  {isEditing ? 'Editar Negócio' : 'Novo Lead'}
                </div>
                <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '18px', fontWeight: 700, color: '#e2e8f8' }}>
                  {isEditing ? form.title || 'Sem título' : 'Adicionar ao Funil'}
                </h2>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                {/* Ações cruzadas — só quando editando lead vinculado */}
                {isEditing && leadVinculado && (
                  <>
                    {leadVinculado.convId && (
                      <button onClick={()=>{onClose();navigate('conversas',{convId:leadVinculado.convId})}}
                        title="Abrir Conversa"
                        style={{ width:30, height:30, borderRadius:9, border:'1px solid rgba(0,255,136,0.2)', background:'rgba(0,255,136,0.08)', color:'#00FF88', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', transition:'all .15s' }}
                        onMouseEnter={e=>{e.currentTarget.style.background='rgba(0,255,136,0.2)'}}
                        onMouseLeave={e=>{e.currentTarget.style.background='rgba(0,255,136,0.08)'}}>
                        <MessageSquare size={13}/>
                      </button>
                    )}
                    <button onClick={()=>{onClose();navigate('ligacoes',{leadId:leadVinculado.id})}}
                      title="Ligar para o lead"
                      style={{ width:30, height:30, borderRadius:9, border:'1px solid rgba(0,212,255,0.2)', background:'rgba(0,212,255,0.08)', color:'#00d4ff', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', transition:'all .15s' }}
                      onMouseEnter={e=>{e.currentTarget.style.background='rgba(0,212,255,0.2)'}}
                      onMouseLeave={e=>{e.currentTarget.style.background='rgba(0,212,255,0.08)'}}>
                      <Phone size={13}/>
                    </button>
                    <button onClick={()=>{onClose();navigate('central_atividades',{leadId:leadVinculado.id})}}
                      title="Ver Atividades"
                      style={{ width:30, height:30, borderRadius:9, border:'1px solid rgba(255,181,71,0.2)', background:'rgba(255,181,71,0.08)', color:'#ffb547', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', transition:'all .15s' }}
                      onMouseEnter={e=>{e.currentTarget.style.background='rgba(255,181,71,0.2)'}}
                      onMouseLeave={e=>{e.currentTarget.style.background='rgba(255,181,71,0.08)'}}>
                      <Activity size={13}/>
                    </button>
                  </>
                )}
                <button
                  onClick={onClose}
                  style={{
                    width: 32, height: 32, borderRadius: '10px', border: 'none',
                    background: 'rgba(255,255,255,0.06)', color: 'rgba(168,180,208,0.6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', transition: 'all 150ms',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,80,80,0.15)'; e.currentTarget.style.color = '#ff6060' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'rgba(168,180,208,0.6)' }}
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Tabs — Form | Timeline (só quando editando) */}
            {isEditing && leadVinculado && (
              <div style={{ display:'flex', gap:0, marginBottom:0 }}>
                {[['form','Negócio'],['timeline','Timeline do Lead']].map(([k,l])=>(
                  <button key={k} onClick={()=>setModalTab(k)} style={{ padding:'8px 16px', fontSize:'11.5px', fontWeight:600, fontFamily:'inherit', background:'transparent', border:'none', cursor:'pointer', color:modalTab===k?'#00FF88':'#7888a8', borderBottom:modalTab===k?'2px solid #00FF88':'2px solid transparent', transition:'all .15s', whiteSpace:'nowrap' }}>{l}</button>
                ))}
              </div>
            )}
          </div>

          {/* Timeline tab */}
          {modalTab === 'timeline' && leadVinculado && (
            <div style={{ padding:'20px 24px', flex:1, overflowY:'auto' }}>
              {/* Lead context card */}
              <div style={{ padding:'12px 14px', borderRadius:14, background:'rgba(0,255,136,0.05)', border:'1px solid rgba(0,255,136,0.15)', marginBottom:18, display:'flex', alignItems:'center', gap:12 }}>
                <div style={{ width:38, height:38, borderRadius:12, background:`${leadVinculado.cor}18`, border:`1.5px solid ${leadVinculado.cor}30`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:700, color:leadVinculado.cor, flexShrink:0 }}>
                  {leadVinculado.avatar}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ fontSize:13, fontWeight:700, color:'#e2e8f8', marginBottom:2 }}>{leadVinculado.nome}</p>
                  <p style={{ fontSize:11, color:'#7888a8' }}>{leadVinculado.cargo} · {leadVinculado.empresa}</p>
                </div>
                <div style={{ textAlign:'right', flexShrink:0 }}>
                  <p style={{ fontSize:13, fontWeight:700, color:'#00FF88' }}>{formatCurrency(leadVinculado.dealValue)}</p>
                  <p style={{ fontSize:10, color:'#3e4a60', marginTop:1 }}>Score IA: {leadVinculado.temperatura}/100</p>
                </div>
              </div>
              <LeadTimeline leadId={leadVinculado.id} compact={false}/>
            </div>
          )}

          {/* Form body */}
          {modalTab === 'form' && (
          <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 18, flex: 1 }}>

            {/* Título + Empresa */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Field label="Nome do Negócio">
                <StyledInput
                  value={form.title}
                  onChange={e => set('title', e.target.value)}
                  placeholder="Ex: Proposta Enterprise"
                />
                {errors.title && <span style={{ fontSize: '11px', color: '#ff6060', marginTop: 4, display: 'block' }}>{errors.title}</span>}
              </Field>
              <Field label="Empresa">
                <StyledInput
                  value={form.company}
                  onChange={e => set('company', e.target.value)}
                  placeholder="Ex: Acme Corp"
                />
                {errors.company && <span style={{ fontSize: '11px', color: '#ff6060', marginTop: 4, display: 'block' }}>{errors.company}</span>}
              </Field>
            </div>

            {/* Valor + Coluna */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Field label="Valor (R$)">
                <StyledInput
                  type="number"
                  value={form.value}
                  onChange={e => set('value', e.target.value)}
                  placeholder="0"
                />
                {errors.value && <span style={{ fontSize: '11px', color: '#ff6060', marginTop: 4, display: 'block' }}>{errors.value}</span>}
              </Field>
              <Field label="Etapa do Funil">
                <select
                  value={form.columnId}
                  onChange={e => set('columnId', e.target.value)}
                  style={{ ...inputStyle, appearance: 'none', cursor: 'pointer' }}
                  onFocus={e => e.target.style.borderColor = 'rgba(0,255,136,0.4)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                >
                  {COLUMNS.map(col => (
                    <option key={col.id} value={col.id} style={{ background: '#0c1120' }}>
                      {col.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            {/* Responsável */}
            <Field label="Responsável">
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {RESPONSIBLE_OPTIONS.map(person => {
                  const active = form.responsible === person.name
                  return (
                    <button
                      key={person.name}
                      onClick={() => selectResponsible(person)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        padding: '7px 12px', borderRadius: '10px', cursor: 'pointer',
                        border: active ? `1px solid ${person.color}55` : '1px solid rgba(255,255,255,0.08)',
                        background: active ? `${person.color}18` : 'rgba(255,255,255,0.04)',
                        transition: 'all 150ms', fontFamily: 'inherit',
                      }}
                    >
                      <span style={{
                        width: 24, height: 24, borderRadius: '7px',
                        background: `${person.color}22`, color: person.color,
                        fontSize: '9px', fontWeight: 700,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        border: `1px solid ${person.color}33`,
                      }}>
                        {person.initials}
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: active ? 600 : 400, color: active ? '#e2e8f8' : '#7888a8' }}>
                        {person.name.split(' ')[0]}
                      </span>
                    </button>
                  )
                })}
              </div>
            </Field>

            {/* Prioridade */}
            <Field label="Prioridade">
              <div style={{ display: 'flex', gap: 8 }}>
                {PRIORITY_OPTIONS.map(p => {
                  const active = form.priority === p.value
                  return (
                    <button
                      key={p.value}
                      onClick={() => set('priority', p.value)}
                      style={{
                        flex: 1, padding: '8px', borderRadius: '10px', cursor: 'pointer',
                        border: active ? `1px solid ${p.color}50` : '1px solid rgba(255,255,255,0.07)',
                        background: active ? `${p.color}18` : 'rgba(255,255,255,0.03)',
                        color: active ? p.color : '#7888a8',
                        fontSize: '12px', fontWeight: active ? 600 : 400,
                        transition: 'all 150ms', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', gap: 6, fontFamily: 'inherit',
                      }}
                    >
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: p.color, boxShadow: active ? `0 0 6px ${p.color}` : 'none' }} />
                      {p.label}
                    </button>
                  )
                })}
              </div>
            </Field>

            {/* Tags */}
            <Field label="Tags">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                {ALL_TAGS.map(tagId => {
                  const cfg = TAG_CONFIG[tagId]
                  const active = form.tags.includes(tagId)
                  return (
                    <button
                      key={tagId}
                      onClick={() => toggleTag(tagId)}
                      style={{
                        padding: '5px 12px', borderRadius: '999px', cursor: 'pointer',
                        fontSize: '11px', fontWeight: 600, letterSpacing: '0.04em',
                        border: active ? `1px solid ${cfg.border}` : '1px solid rgba(255,255,255,0.08)',
                        background: active ? cfg.bg : 'rgba(255,255,255,0.04)',
                        color: active ? cfg.color : '#7888a8',
                        transition: 'all 150ms', fontFamily: 'inherit',
                      }}
                    >
                      {cfg.label}
                    </button>
                  )
                })}
              </div>
            </Field>

            {/* Indicadores */}
            <Field label="Indicadores de Contato">
              <div style={{ display: 'flex', gap: 10 }}>
                {[
                  { key: 'hasWhatsapp', label: 'WhatsApp Pendente', icon: '💬', color: '#00FF88' },
                  { key: 'hasCall',     label: 'Ligação Agendada',  icon: '📞', color: '#00d4ff' },
                ].map(ind => {
                  const active = form[ind.key]
                  return (
                    <button
                      key={ind.key}
                      onClick={() => set(ind.key, !active)}
                      style={{
                        flex: 1, padding: '9px 12px', borderRadius: '12px', cursor: 'pointer',
                        border: active ? `1px solid ${ind.color}40` : '1px solid rgba(255,255,255,0.07)',
                        background: active ? `${ind.color}12` : 'rgba(255,255,255,0.03)',
                        color: active ? ind.color : '#7888a8',
                        fontSize: '12px', fontWeight: active ? 600 : 400,
                        display: 'flex', alignItems: 'center', gap: 8, transition: 'all 150ms',
                        fontFamily: 'inherit',
                      }}
                    >
                      <span style={{ fontSize: '14px' }}>{ind.icon}</span>
                      {ind.label}
                    </button>
                  )
                })}
              </div>
            </Field>

            {/* Notas */}
            <Field label="Notas / Observações">
              <textarea
                value={form.notes}
                onChange={e => set('notes', e.target.value)}
                placeholder="Anotações sobre este negócio..."
                rows={3}
                style={{
                  ...inputStyle, resize: 'vertical', minHeight: '80px', lineHeight: 1.5,
                }}
                onFocus={e => e.target.style.borderColor = 'rgba(0,255,136,0.4)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
              />
            </Field>
          </div>
          )} {/* end modalTab === 'form' */}

          {/* Footer — só no tab form */}
          {modalTab === 'form' && (
          <div style={{
            padding: '16px 24px 20px', borderTop: '1px solid rgba(255,255,255,0.07)',
            display: 'flex', gap: 10, position: 'sticky', bottom: 0,
            background: 'rgba(11,16,28,0.97)',
          }}>
            {isEditing && !confirmDelete && (
              <button
                onClick={() => setConfirmDelete(true)}
                style={{
                  padding: '9px 14px', borderRadius: '12px', border: '1px solid rgba(255,96,96,0.2)',
                  background: 'rgba(255,96,96,0.08)', color: '#ff6060', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 6, fontSize: '12.5px', fontWeight: 600,
                  fontFamily: 'inherit', transition: 'all 150ms',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,96,96,0.18)' }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,96,96,0.08)' }}
              >
                <Trash2 size={14} /> Excluir
              </button>
            )}

            {confirmDelete && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
                <AlertTriangle size={14} style={{ color: '#ff6060', flexShrink: 0 }} />
                <span style={{ fontSize: '12px', color: '#ff6060', flex: 1 }}>Confirmar exclusão?</span>
                <button onClick={handleDelete} style={{ padding: '7px 14px', borderRadius: '10px', border: 'none', background: '#ff6060', color: '#fff', cursor: 'pointer', fontSize: '12px', fontWeight: 700, fontFamily: 'inherit' }}>
                  Sim
                </button>
                <button onClick={() => setConfirmDelete(false)} style={{ padding: '7px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: '#7888a8', cursor: 'pointer', fontSize: '12px', fontFamily: 'inherit' }}>
                  Não
                </button>
              </div>
            )}

            {!confirmDelete && (
              <>
                <div style={{ flex: 1 }} />
                <button
                  onClick={onClose}
                  style={{
                    padding: '9px 18px', borderRadius: '12px',
                    border: '1px solid rgba(255,255,255,0.1)',
                    background: 'transparent', color: '#7888a8',
                    cursor: 'pointer', fontSize: '13px', fontWeight: 500,
                    fontFamily: 'inherit', transition: 'all 150ms',
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSubmit}
                  style={{
                    padding: '9px 22px', borderRadius: '12px', border: 'none', cursor: 'pointer',
                    background: 'linear-gradient(135deg, #00FF88, #00d4aa)',
                    color: '#060912', fontSize: '13px', fontWeight: 700,
                    display: 'flex', alignItems: 'center', gap: 7,
                    boxShadow: '0 4px 16px rgba(0,255,136,0.3)',
                    fontFamily: 'inherit', transition: 'all 200ms',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 6px 24px rgba(0,255,136,0.5)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
                  onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,255,136,0.3)'; e.currentTarget.style.transform = 'translateY(0)' }}
                >
                  <Save size={14} />
                  {isEditing ? 'Salvar Alterações' : 'Adicionar Lead'}
                </button>
              </>
            )}
          </div>
          )} {/* end modalTab === 'form' footer */}
        </div>
      </div>

      <style>{`
        @keyframes fadeInOverlay { from { opacity: 0 } to { opacity: 1 } }
        @keyframes slideUpModal {
          from { opacity: 0; transform: translateY(16px) scale(0.98) }
          to   { opacity: 1; transform: translateY(0) scale(1) }
        }
        input[type=number]::-webkit-inner-spin-button { opacity: 0 }
        select option { background: #0c1120; }
      `}</style>
    </>
  )
}
