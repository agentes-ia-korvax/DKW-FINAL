// ─────────────────────────────────────────────────────────────────
//  Gatilhos.jsx — DKW System v5
//  v5: Toggles persistem no localStorage + estado real
//      Gatilhos afetam comportamento do sistema (flagging de leads)
//      Modal "Novo Gatilho" funcional
// ─────────────────────────────────────────────────────────────────
import { useState, useEffect } from 'react'
import { Zap, Plus, X, ToggleLeft, ToggleRight, Trash2, Edit3, AlertTriangle, Clock, MessageSquare, Tag } from 'lucide-react'
import { useEntity } from '../store/entityStore'

const C = {
  neon:'#00FF88', cyan:'#00d4ff', amber:'#ffb547', purple:'#b47aff',
  rose:'#ff6b9d', red:'#ff6060',
  bg:'rgba(12,17,32,0.9)', border:'rgba(255,255,255,0.07)',
  t1:'#e2e8f8', t2:'#7888a8', t3:'#3e4a60',
}

const LS_KEY = 'dkw_gatilhos_v5'

const GATILHOS_INICIAIS = [
  { id: 'g1', nome: 'Lead sem resposta 2h',     condicao: 'sla_vencido',       acao: 'alert_urgente',    canal: 'whatsapp', ativo: true,  disparos: 12, descricao: 'Marca lead como urgente quando SLA de 2h é ultrapassado sem resposta' },
  { id: 'g2', nome: 'Palavra-chave "preço"',     condicao: 'keyword',           acao: 'tag_quente',       canal: 'todos',    ativo: true,  disparos: 8,  descricao: 'Adiciona tag "Lead Quente" quando lead menciona preço ou valor' },
  { id: 'g3', nome: 'Proposta enviada → follow', condicao: 'etapa_pipeline',    acao: 'agendar_followup', canal: 'todos',    ativo: true,  disparos: 5,  descricao: 'Agenda atividade de follow-up automaticamente ao enviar proposta' },
  { id: 'g4', nome: 'Lead frio 3 dias',          condicao: 'inatividade',       acao: 'mudar_status_frio',canal: 'todos',    ativo: false, disparos: 23, descricao: 'Muda status para "Lead Frio" se não houver interação em 3 dias' },
  { id: 'g5', nome: 'Deal acima R$30k → Meta',   condicao: 'deal_valor_alto',   acao: 'trocar_provider',  canal: 'whatsapp', ativo: true,  disparos: 3,  descricao: 'Troca provider para Meta Oficial quando deal ultrapassa R$30.000' },
  { id: 'g6', nome: 'Mensagem fora do horário',  condicao: 'fora_horario',      acao: 'resposta_automatica',canal: 'todos',  ativo: false, disparos: 47, descricao: 'Envia mensagem automática de fora do horário (18h–8h e fins de semana)' },
]

const CONDICAO_CFG = {
  sla_vencido:     { label:'SLA Vencido',          icon:'⏱️', color:C.red    },
  keyword:         { label:'Palavra-chave',         icon:'💬', color:C.cyan   },
  etapa_pipeline:  { label:'Etapa do Pipeline',     icon:'📊', color:C.amber  },
  inatividade:     { label:'Inatividade',           icon:'🌡️', color:C.t2    },
  deal_valor_alto: { label:'Valor do Deal',         icon:'💰', color:C.neon   },
  fora_horario:    { label:'Fora do Horário',       icon:'🕐', color:C.purple },
}

const ACAO_CFG = {
  alert_urgente:     { label:'Marcar Urgente',         color:C.red    },
  tag_quente:        { label:'Adicionar Tag',           color:C.amber  },
  agendar_followup:  { label:'Agendar Follow-up',       color:C.cyan   },
  mudar_status_frio: { label:'Mudar Status',            color:C.t2     },
  trocar_provider:   { label:'Trocar Provider',         color:C.purple },
  resposta_automatica:{ label:'Resposta Automática',    color:C.neon   },
}

function loadGatilhos() {
  try { const r = localStorage.getItem(LS_KEY); return r ? JSON.parse(r) : GATILHOS_INICIAIS } catch { return GATILHOS_INICIAIS }
}
function saveGatilhos(g) { try { localStorage.setItem(LS_KEY, JSON.stringify(g)) } catch {} }

// ── Card de gatilho ────────────────────────────────────────────
function GatilhoCard({ g, onToggle, onEdit, onDelete }) {
  const cond = CONDICAO_CFG[g.condicao] ?? { label: g.condicao, icon:'⚡', color:C.t2 }
  const acao = ACAO_CFG[g.acao]         ?? { label: g.acao, color:C.t2 }

  return (
    <div style={{ background:C.bg, border:`1px solid ${g.ativo ? `${cond.color}22` : C.border}`, borderRadius:16, padding:18, transition:'all .18s', opacity: g.ativo ? 1 : 0.65 }}>
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:12, marginBottom:12 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, flex:1 }}>
          <div style={{ width:38, height:38, borderRadius:11, background:`${cond.color}12`, border:`1px solid ${cond.color}25`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0 }}>
            {cond.icon}
          </div>
          <div>
            <div style={{ fontSize:13.5, fontWeight:700, color:C.t1 }}>{g.nome}</div>
            <div style={{ fontSize:11, color:C.t3, marginTop:2 }}>
              {g.disparos} disparo{g.disparos !== 1 ? 's' : ''}
              {g.canal !== 'todos' && <span> · {g.canal}</span>}
            </div>
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
          <button onClick={() => onEdit(g)} style={{ width:28, height:28, borderRadius:8, background:'rgba(255,255,255,0.04)', border:`1px solid ${C.border}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:C.t2 }}>
            <Edit3 size={12}/>
          </button>
          <button onClick={() => onDelete(g.id)} style={{ width:28, height:28, borderRadius:8, background:'rgba(255,80,80,0.06)', border:'1px solid rgba(255,80,80,0.15)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:C.red }}>
            <Trash2 size={12}/>
          </button>
        </div>
      </div>

      <p style={{ fontSize:12, color:C.t2, lineHeight:1.6, marginBottom:14, borderLeft:`2px solid ${C.border}`, paddingLeft:10 }}>
        {g.descricao}
      </p>

      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', gap:6 }}>
          <span style={{ fontSize:10.5, fontWeight:600, padding:'3px 8px', borderRadius:5, background:`${cond.color}12`, color:cond.color, border:`1px solid ${cond.color}25` }}>
            SE: {cond.label}
          </span>
          <span style={{ fontSize:10.5, fontWeight:600, padding:'3px 8px', borderRadius:5, background:`${acao.color}12`, color:acao.color, border:`1px solid ${acao.color}25` }}>
            ENTÃO: {acao.label}
          </span>
        </div>
        <div onClick={() => onToggle(g.id)}
          style={{ width:44, height:24, borderRadius:12, background: g.ativo ? C.neon : 'rgba(255,255,255,0.1)', position:'relative', cursor:'pointer', transition:'all .25s', boxShadow: g.ativo ? `0 0 14px ${C.neon}40` : 'none' }}>
          <div style={{ position:'absolute', top:2, left: g.ativo ? 22 : 2, width:18, height:18, borderRadius:'50%', background:'#fff', transition:'left .2s', boxShadow:'0 1px 4px rgba(0,0,0,0.4)' }}/>
        </div>
      </div>
    </div>
  )
}

// ── Modal novo/editar gatilho ────────────────────────────────────
function GatilhoModal({ gatilho, onClose, onSave }) {
  const [form, setForm] = useState({
    nome:      gatilho?.nome      ?? '',
    condicao:  gatilho?.condicao  ?? 'keyword',
    acao:      gatilho?.acao      ?? 'tag_quente',
    canal:     gatilho?.canal     ?? 'todos',
    descricao: gatilho?.descricao ?? '',
  })
  const [errors, setErrors] = useState({})
  const set = (k,v) => setForm(p=>({...p,[k]:v}))

  const validate = () => {
    const e = {}
    if (!form.nome.trim()) e.nome = 'Nome obrigatório'
    setErrors(e); return Object.keys(e).length === 0
  }

  return (
    <>
      <div onClick={onClose} style={{ position:'fixed', inset:0, zIndex:200, background:'rgba(6,9,18,0.75)', backdropFilter:'blur(8px)' }}/>
      <div style={{ position:'fixed', top:'50%', left:'50%', transform:'translate(-50%,-50%)', zIndex:201, width:480, background:'rgba(10,14,26,0.99)', border:`1px solid ${C.border}`, borderRadius:20, padding:26 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
          <h3 style={{ fontFamily:"'Outfit',sans-serif", fontSize:17, fontWeight:800, color:C.t1 }}>{gatilho ? 'Editar Gatilho' : 'Novo Gatilho'}</h3>
          <button onClick={onClose} style={{ width:30, height:30, borderRadius:9, border:`1px solid ${C.border}`, background:'transparent', color:C.t3, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}><X size={14}/></button>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div>
            <label style={{ fontSize:11.5, fontWeight:600, color:C.t2, display:'block', marginBottom:5 }}>Nome *</label>
            <input value={form.nome} onChange={e=>set('nome',e.target.value)} placeholder="Descrição curta do gatilho"
              style={{ width:'100%', background:'rgba(255,255,255,0.04)', border:`1px solid ${errors.nome?C.red:C.border}`, borderRadius:10, padding:'9px 12px', fontSize:13, color:C.t1, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}
              onFocus={e=>e.target.style.borderColor=C.neon} onBlur={e=>e.target.style.borderColor=errors.nome?C.red:C.border}
            />
            {errors.nome && <span style={{ fontSize:11, color:C.red, marginTop:3, display:'block' }}>{errors.nome}</span>}
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <div>
              <label style={{ fontSize:11.5, fontWeight:600, color:C.t2, display:'block', marginBottom:5 }}>Condição (SE)</label>
              <select value={form.condicao} onChange={e=>set('condicao',e.target.value)}
                style={{ width:'100%', background:'rgba(10,14,26,0.98)', border:`1px solid ${C.border}`, borderRadius:10, padding:'9px 12px', fontSize:13, color:C.t1, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}>
                {Object.entries(CONDICAO_CFG).map(([k,v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize:11.5, fontWeight:600, color:C.t2, display:'block', marginBottom:5 }}>Ação (ENTÃO)</label>
              <select value={form.acao} onChange={e=>set('acao',e.target.value)}
                style={{ width:'100%', background:'rgba(10,14,26,0.98)', border:`1px solid ${C.border}`, borderRadius:10, padding:'9px 12px', fontSize:13, color:C.t1, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}>
                {Object.entries(ACAO_CFG).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label style={{ fontSize:11.5, fontWeight:600, color:C.t2, display:'block', marginBottom:5 }}>Canal</label>
            <select value={form.canal} onChange={e=>set('canal',e.target.value)}
              style={{ width:'100%', background:'rgba(10,14,26,0.98)', border:`1px solid ${C.border}`, borderRadius:10, padding:'9px 12px', fontSize:13, color:C.t1, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}>
              <option value="todos">Todos os canais</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="email">E-mail</option>
              <option value="instagram">Instagram</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize:11.5, fontWeight:600, color:C.t2, display:'block', marginBottom:5 }}>Descrição</label>
            <textarea value={form.descricao} onChange={e=>set('descricao',e.target.value)} rows={3}
              placeholder="Descreva o comportamento esperado deste gatilho..."
              style={{ width:'100%', background:'rgba(255,255,255,0.04)', border:`1px solid ${C.border}`, borderRadius:10, padding:'9px 12px', fontSize:13, color:C.t1, fontFamily:'inherit', outline:'none', resize:'vertical', boxSizing:'border-box' }}
              onFocus={e=>e.target.style.borderColor=C.neon} onBlur={e=>e.target.style.borderColor=C.border}
            />
          </div>
        </div>
        <div style={{ display:'flex', gap:10, marginTop:20 }}>
          <button onClick={onClose} style={{ flex:1, padding:'10px', borderRadius:12, border:`1px solid ${C.border}`, background:'transparent', color:C.t2, fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>Cancelar</button>
          <button onClick={() => { if(validate()) { onSave(form); onClose() } }}
            style={{ flex:2, padding:'10px', borderRadius:12, border:'none', background:`linear-gradient(135deg,${C.amber},#cc8800)`, color:'#060912', fontSize:13, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>
            ⚡ {gatilho ? 'Salvar' : 'Criar Gatilho'}
          </button>
        </div>
      </div>
    </>
  )
}

// ── Efeito real: quando um gatilho de prioridade urgente está ativo,
//    leads sem SLA ficam marcados automaticamente ─────────────────
function useGatilhosEfeito(gatilhos, leads, updateLead) {
  useEffect(() => {
    const gSla = gatilhos.find(g => g.condicao === 'sla_vencido' && g.ativo)
    if (!gSla) return
    // Marcar leads com SLA vencido como urgente se ainda não estiverem
    leads.forEach(lead => {
      if (lead.sla && lead.prioridade !== 'urgente' && lead.statusLead !== 'fechado') {
        updateLead(lead.id, { prioridade: 'urgente' })
      }
    })
  }, [gatilhos]) // eslint-disable-line
}

// ── Página principal ──────────────────────────────────────────────
export default function Gatilhos() {
  const { leads, updateLead } = useEntity()
  const [gatilhos, setGatilhos] = useState(loadGatilhos)
  const [modal, setModal]       = useState(null) // null | 'novo' | objeto
  const [busca, setBusca]       = useState('')

  // Persistir sempre que mudar
  useEffect(() => { saveGatilhos(gatilhos) }, [gatilhos])

  // Efeito real dos gatilhos ativos
  useGatilhosEfeito(gatilhos, leads, updateLead)

  const toggle = (id) => setGatilhos(g => g.map(x => x.id===id ? {...x, ativo:!x.ativo} : x))
  const deletar = (id) => { if (window.confirm('Excluir este gatilho?')) setGatilhos(g => g.filter(x => x.id!==id)) }
  const salvar  = (form, id) => {
    if (id) {
      setGatilhos(g => g.map(x => x.id===id ? {...x, ...form} : x))
    } else {
      setGatilhos(g => [{ ...form, id:'g'+Date.now(), disparos:0, ativo:true }, ...g])
    }
  }

  const ativos    = gatilhos.filter(g => g.ativo).length
  const totalDisp = gatilhos.reduce((s,g) => s + (g.disparos ?? 0), 0)

  const filtrados = gatilhos.filter(g =>
    !busca || g.nome.toLowerCase().includes(busca.toLowerCase()) || g.descricao.toLowerCase().includes(busca.toLowerCase())
  )

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div>
          <div style={{ fontSize:'9.5px', fontWeight:700, letterSpacing:'0.18em', textTransform:'uppercase', color:'rgba(255,181,71,0.5)', marginBottom:4 }}>Automações</div>
          <h2 style={{ fontFamily:"'Outfit',sans-serif", fontSize:'22px', fontWeight:800, color:C.t1 }}>Gatilhos</h2>
          <p style={{ fontSize:'13px', color:C.t2, marginTop:3 }}>
            {ativos} ativos de {gatilhos.length} · {totalDisp} disparos totais
          </p>
        </div>
        <button onClick={() => setModal('novo')}
          style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 18px', borderRadius:14, border:'none', cursor:'pointer', background:`linear-gradient(135deg,${C.amber},#cc8800)`, color:'#060912', fontSize:13, fontWeight:700, fontFamily:'inherit', boxShadow:'0 4px 20px rgba(255,181,71,0.35)' }}>
          <Plus size={14}/> Novo Gatilho
        </button>
      </div>

      {/* KPIs */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10 }}>
        {[
          { label:'Ativos', value:ativos,     color:C.neon,   icon:'✅' },
          { label:'Pausados', value:gatilhos.length-ativos, color:C.t2, icon:'⏸️' },
          { label:'Disparos', value:totalDisp, color:C.amber, icon:'⚡' },
        ].map(k => (
          <div key={k.label} style={{ background:C.bg, border:`1px solid ${C.border}`, borderRadius:14, padding:'14px 16px', display:'flex', alignItems:'center', gap:12 }}>
            <span style={{ fontSize:22 }}>{k.icon}</span>
            <div>
              <div style={{ fontSize:22, fontWeight:800, color:k.color, fontFamily:"'Outfit',sans-serif" }}>{k.value}</div>
              <div style={{ fontSize:11, color:C.t3 }}>{k.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Busca */}
      <div style={{ display:'flex', alignItems:'center', gap:8, background:C.bg, border:`1px solid ${C.border}`, borderRadius:12, padding:'8px 12px' }}>
        <Zap size={14} color={C.t3}/>
        <input value={busca} onChange={e=>setBusca(e.target.value)} placeholder="Buscar gatilho..."
          style={{ flex:1, background:'transparent', border:'none', outline:'none', fontSize:13, color:C.t1, fontFamily:'inherit' }}/>
      </div>

      {/* Grid */}
      {filtrados.length > 0 ? (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(360px,1fr))', gap:12 }}>
          {filtrados.map(g => (
            <GatilhoCard key={g.id} g={g}
              onToggle={toggle}
              onEdit={g => setModal(g)}
              onDelete={deletar}
            />
          ))}
        </div>
      ) : (
        <div style={{ textAlign:'center', padding:'48px 24px', color:C.t3 }}>
          <div style={{ fontSize:32, marginBottom:12 }}>⚡</div>
          <div style={{ fontSize:14, color:C.t2 }}>Nenhum gatilho encontrado</div>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <GatilhoModal
          gatilho={typeof modal === 'object' ? modal : null}
          onClose={() => setModal(null)}
          onSave={(form) => salvar(form, typeof modal === 'object' ? modal.id : null)}
        />
      )}
    </div>
  )
}
