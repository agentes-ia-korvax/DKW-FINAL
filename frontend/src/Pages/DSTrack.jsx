// ─────────────────────────────────────────────────────────────────
//  DSTrack.jsx — DKW System v5
//  v5: Links de rastreamento reais — criar, copiar, ver cliques
//      Clique em link → pode navegar para conversa do lead
//      Dados persistem no localStorage
// ─────────────────────────────────────────────────────────────────
import { useState, useEffect } from 'react'
import { Link2, Plus, Copy, Check, ExternalLink, Trash2, TrendingUp, Eye, X, MousePointer } from 'lucide-react'
import { useEntity, formatCurrency } from '../store/entityStore'
import { useNavigateTo } from '../store/navStore'

const C = {
  neon:'#00FF88', cyan:'#00d4ff', amber:'#ffb547', purple:'#b47aff',
  rose:'#ff6b9d', red:'#ff6060',
  bg:'rgba(12,17,32,0.9)', border:'rgba(255,255,255,0.07)',
  t1:'#e2e8f8', t2:'#7888a8', t3:'#3e4a60',
}

const LS_KEY = 'dkw_dstrack_v5'

const LINKS_INICIAIS = [
  { id:'lk1', nome:'Proposta Maria Silva', url:'https://proposta.dkw.com.br/fintech-x', leadId:'l1', tipo:'proposta', cliques:14, ultimoClique:'Hoje · 14:22', criado:'2025-01-10', ativo:true, copiado:0 },
  { id:'lk2', nome:'Checkout Juliana FitLife', url:'https://checkout.dkw.com.br/fitlife', leadId:'l3', tipo:'checkout', cliques:8,  ultimoClique:'Hoje · 12:01', criado:'2025-01-08', ativo:true, copiado:0 },
  { id:'lk3', nome:'Demo Carlos Rocha', url:'https://demo.dkw.com.br/distrib', leadId:'l2', tipo:'demo', cliques:3, ultimoClique:'Ontem · 16:30', criado:'2025-01-09', ativo:true, copiado:0 },
  { id:'lk4', nome:'Contrato Carla Bela Vista', url:'https://doc.dkw.com.br/bela-vista', leadId:'l7', tipo:'contrato', cliques:21, ultimoClique:'Hoje · 09:15', criado:'2025-01-05', ativo:true, copiado:0 },
  { id:'lk5', nome:'Onboarding Roberto Alfa', url:'https://onboard.dkw.com.br/alfa', leadId:'l4', tipo:'onboarding', cliques:0, ultimoClique:null, criado:'2025-01-12', ativo:false, copiado:0 },
]

const TIPO_CFG = {
  proposta:   { label:'Proposta',   color:C.amber,  icon:'📄' },
  checkout:   { label:'Checkout',   color:C.neon,   icon:'💳' },
  demo:       { label:'Demo',       color:C.cyan,   icon:'🎥' },
  contrato:   { label:'Contrato',   color:C.purple, icon:'📝' },
  onboarding: { label:'Onboarding', color:C.rose,   icon:'🚀' },
  outro:      { label:'Outro',      color:C.t2,     icon:'🔗' },
}

function loadLinks() {
  try { const r = localStorage.getItem(LS_KEY); return r ? JSON.parse(r) : LINKS_INICIAIS } catch { return LINKS_INICIAIS }
}
function saveLinks(l) { try { localStorage.setItem(LS_KEY, JSON.stringify(l)) } catch {} }

// ── Card de link ───────────────────────────────────────────────
function LinkCard({ link, lead, onCopy, onDelete, onToggle, onSimulateClick, navigate }) {
  const [copied, setCopied] = useState(false)
  const tcfg = TIPO_CFG[link.tipo] ?? TIPO_CFG.outro

  const handleCopy = () => {
    navigator.clipboard?.writeText(link.url).catch(() => {})
    onCopy(link.id)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div style={{ background:C.bg, border:`1px solid ${link.ativo ? `${tcfg.color}22` : C.border}`, borderRadius:16, padding:18, transition:'all .18s', opacity: link.ativo ? 1 : 0.6 }}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:10, marginBottom:12 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, flex:1 }}>
          <div style={{ width:36, height:36, borderRadius:10, background:`${tcfg.color}12`, border:`1px solid ${tcfg.color}25`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0 }}>
            {tcfg.icon}
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontSize:13.5, fontWeight:700, color:C.t1, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{link.nome}</div>
            <div style={{ fontSize:11, color:C.t3, marginTop:2, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{link.url}</div>
          </div>
        </div>
        <div style={{ display:'flex', gap:5, flexShrink:0 }}>
          <button onClick={() => onDelete(link.id)} style={{ width:28, height:28, borderRadius:8, background:'rgba(255,80,80,0.06)', border:'1px solid rgba(255,80,80,0.15)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:C.red }}>
            <Trash2 size={12}/>
          </button>
        </div>
      </div>

      {/* Métricas */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8, marginBottom:14 }}>
        <div style={{ textAlign:'center', padding:'8px 6px', background:'rgba(255,255,255,0.03)', borderRadius:9 }}>
          <div style={{ fontSize:18, fontWeight:800, color: link.cliques > 0 ? tcfg.color : C.t3, fontFamily:"'Outfit',sans-serif" }}>{link.cliques}</div>
          <div style={{ fontSize:10, color:C.t3 }}>cliques</div>
        </div>
        <div style={{ textAlign:'center', padding:'8px 6px', background:'rgba(255,255,255,0.03)', borderRadius:9 }}>
          <div style={{ fontSize:18, fontWeight:800, color:C.t2, fontFamily:"'Outfit',sans-serif" }}>{link.copiado ?? 0}</div>
          <div style={{ fontSize:10, color:C.t3 }}>cópias</div>
        </div>
        <div style={{ textAlign:'center', padding:'8px 6px', background:'rgba(255,255,255,0.03)', borderRadius:9 }}>
          <div style={{ fontSize:11, fontWeight:600, color: link.ativo ? C.neon : C.t3 }}>{link.ativo ? 'Ativo' : 'Inativo'}</div>
          <div style={{ fontSize:10, color:C.t3 }}>status</div>
        </div>
      </div>

      {/* Lead vinculado */}
      {lead && (
        <div style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 10px', borderRadius:10, background:'rgba(255,255,255,0.03)', border:`1px solid ${C.border}`, marginBottom:12 }}>
          <div style={{ width:24, height:24, borderRadius:'50%', background:`${lead.cor}18`, border:`1px solid ${lead.cor}40`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:9, fontWeight:700, color:lead.cor, flexShrink:0 }}>{lead.avatar}</div>
          <div style={{ flex:1, minWidth:0 }}>
            <span style={{ fontSize:12, fontWeight:600, color:C.t1 }}>{lead.nome}</span>
            <span style={{ fontSize:11, color:C.t3, marginLeft:6 }}>{lead.empresa}</span>
          </div>
          {lead.convId && (
            <button onClick={() => navigate('conversas', { convId:lead.convId })} style={{ fontSize:10.5, fontWeight:600, padding:'3px 8px', borderRadius:6, background:'rgba(0,255,136,0.08)', border:'1px solid rgba(0,255,136,0.2)', color:C.neon, cursor:'pointer', fontFamily:'inherit', flexShrink:0 }}>
              Conversa
            </button>
          )}
        </div>
      )}

      {link.ultimoClique && (
        <div style={{ fontSize:11, color:C.t3, marginBottom:12 }}>Último clique: <span style={{ color:C.t2 }}>{link.ultimoClique}</span></div>
      )}

      {/* Ações */}
      <div style={{ display:'flex', gap:6 }}>
        <button onClick={handleCopy}
          style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:6, padding:'7px', borderRadius:9, background: copied ? 'rgba(0,255,136,0.1)' : 'rgba(255,255,255,0.04)', border:`1px solid ${copied ? 'rgba(0,255,136,0.25)' : C.border}`, color: copied ? C.neon : C.t2, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit', transition:'all .15s' }}>
          {copied ? <><Check size={11}/> Copiado!</> : <><Copy size={11}/> Copiar</>}
        </button>
        <button onClick={() => onSimulateClick(link.id)}
          style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:6, padding:'7px', borderRadius:9, background:'rgba(255,181,71,0.07)', border:'1px solid rgba(255,181,71,0.2)', color:C.amber, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit', transition:'all .15s' }}>
          <MousePointer size={11}/> +1 clique
        </button>
        <button onClick={() => onToggle(link.id)}
          style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:6, padding:'7px', borderRadius:9, background: link.ativo ? 'rgba(255,80,80,0.07)' : 'rgba(0,255,136,0.07)', border:`1px solid ${link.ativo ? 'rgba(255,80,80,0.2)' : 'rgba(0,255,136,0.2)'}`, color: link.ativo ? C.red : C.neon, fontSize:11.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit', transition:'all .15s' }}>
          {link.ativo ? 'Pausar' : 'Ativar'}
        </button>
      </div>
    </div>
  )
}

// ── Modal Novo Link ─────────────────────────────────────────────
function NovoLinkModal({ onClose, onSave, leads }) {
  const [form, setForm] = useState({ nome:'', url:'', tipo:'proposta', leadId:'' })
  const [errors, setErrors] = useState({})
  const set = (k,v) => setForm(p=>({...p,[k]:v}))

  const validate = () => {
    const e = {}
    if (!form.nome.trim()) e.nome = 'Nome obrigatório'
    if (!form.url.trim())  e.url  = 'URL obrigatória'
    setErrors(e); return Object.keys(e).length === 0
  }
  const handleSave = () => {
    if (!validate()) return
    onSave(form); onClose()
  }

  return (
    <>
      <div onClick={onClose} style={{ position:'fixed', inset:0, zIndex:200, background:'rgba(6,9,18,0.75)', backdropFilter:'blur(8px)' }}/>
      <div style={{ position:'fixed', top:'50%', left:'50%', transform:'translate(-50%,-50%)', zIndex:201, width:460, background:'rgba(10,14,26,0.99)', border:`1px solid ${C.border}`, borderRadius:20, padding:26 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
          <h3 style={{ fontFamily:"'Outfit',sans-serif", fontSize:17, fontWeight:800, color:C.t1 }}>Novo Link Rastreado</h3>
          <button onClick={onClose} style={{ width:30, height:30, borderRadius:9, border:`1px solid ${C.border}`, background:'transparent', color:C.t3, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}><X size={14}/></button>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div>
            <label style={{ fontSize:11.5, fontWeight:600, color:C.t2, display:'block', marginBottom:5 }}>Nome *</label>
            <input value={form.nome} onChange={e=>set('nome',e.target.value)} placeholder="Ex: Proposta João Silva"
              style={{ width:'100%', background:'rgba(255,255,255,0.04)', border:`1px solid ${errors.nome?C.red:C.border}`, borderRadius:10, padding:'9px 12px', fontSize:13, color:C.t1, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}
              onFocus={e=>e.target.style.borderColor=C.neon} onBlur={e=>e.target.style.borderColor=errors.nome?C.red:C.border}
            />
            {errors.nome && <span style={{ fontSize:11, color:C.red, marginTop:3, display:'block' }}>{errors.nome}</span>}
          </div>
          <div>
            <label style={{ fontSize:11.5, fontWeight:600, color:C.t2, display:'block', marginBottom:5 }}>URL *</label>
            <input value={form.url} onChange={e=>set('url',e.target.value)} placeholder="https://..."
              style={{ width:'100%', background:'rgba(255,255,255,0.04)', border:`1px solid ${errors.url?C.red:C.border}`, borderRadius:10, padding:'9px 12px', fontSize:13, color:C.t1, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}
              onFocus={e=>e.target.style.borderColor=C.neon} onBlur={e=>e.target.style.borderColor=errors.url?C.red:C.border}
            />
            {errors.url && <span style={{ fontSize:11, color:C.red, marginTop:3, display:'block' }}>{errors.url}</span>}
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <div>
              <label style={{ fontSize:11.5, fontWeight:600, color:C.t2, display:'block', marginBottom:5 }}>Tipo</label>
              <select value={form.tipo} onChange={e=>set('tipo',e.target.value)}
                style={{ width:'100%', background:'rgba(10,14,26,0.98)', border:`1px solid ${C.border}`, borderRadius:10, padding:'9px 12px', fontSize:13, color:C.t1, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}>
                {Object.entries(TIPO_CFG).map(([k,v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize:11.5, fontWeight:600, color:C.t2, display:'block', marginBottom:5 }}>Lead</label>
              <select value={form.leadId} onChange={e=>set('leadId',e.target.value)}
                style={{ width:'100%', background:'rgba(10,14,26,0.98)', border:`1px solid ${C.border}`, borderRadius:10, padding:'9px 12px', fontSize:13, color:C.t1, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}>
                <option value="">— Nenhum —</option>
                {leads.map(l => <option key={l.id} value={l.id}>{l.nome}</option>)}
              </select>
            </div>
          </div>
        </div>
        <div style={{ display:'flex', gap:10, marginTop:20 }}>
          <button onClick={onClose} style={{ flex:1, padding:'10px', borderRadius:12, border:`1px solid ${C.border}`, background:'transparent', color:C.t2, fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>Cancelar</button>
          <button onClick={handleSave} style={{ flex:2, padding:'10px', borderRadius:12, border:'none', background:`linear-gradient(135deg,${C.cyan},#0099cc)`, color:'#060912', fontSize:13, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>
            🔗 Criar Link
          </button>
        </div>
      </div>
    </>
  )
}

// ── Página principal ──────────────────────────────────────────────
export default function DSTrack() {
  const { leads, addTimelineEvent } = useEntity()
  const navigate = useNavigateTo()
  const [links, setLinks]       = useState(loadLinks)
  const [novoModal, setNovoModal] = useState(false)
  const [filtro, setFiltro]     = useState('todos')

  useEffect(() => { saveLinks(links) }, [links])

  const totalCliques = links.reduce((s,l) => s + l.cliques, 0)
  const ativos       = links.filter(l => l.ativo).length

  const addLink = (form) => {
    const lead = leads.find(l => l.id === form.leadId)
    setLinks(prev => [{
      id: 'lk' + Date.now(),
      nome: form.nome, url: form.url, tipo: form.tipo,
      leadId: form.leadId || null,
      cliques: 0, copiado: 0,
      ultimoClique: null, criado: new Date().toLocaleDateString('pt-BR'),
      ativo: true,
    }, ...prev])
  }

  const toggleLink = (id) => setLinks(prev => prev.map(l => l.id===id ? {...l, ativo:!l.ativo} : l))
  const deleteLink = (id) => { if (window.confirm('Excluir este link?')) setLinks(prev => prev.filter(l => l.id!==id)) }
  const onCopy     = (id) => setLinks(prev => prev.map(l => l.id===id ? {...l, copiado:(l.copiado??0)+1} : l))

  const simulateClick = (id) => {
    const link = links.find(l => l.id === id)
    if (!link || !link.ativo) return
    const hora = new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})
    setLinks(prev => prev.map(l => l.id===id ? {...l, cliques:(l.cliques)+1, ultimoClique:`Hoje · ${hora}`} : l))
    // Gerar evento na timeline do lead vinculado
    if (link.leadId) {
      addTimelineEvent(link.leadId, {
        type:'arquivo', icon:'🔗',
        label:`Link acessado: ${link.nome}`,
        desc:`Tipo: ${TIPO_CFG[link.tipo]?.label ?? link.tipo}`,
        time: hora, date:'Hoje', color:'#00d4ff'
      })
    }
  }

  const filtrados = links.filter(l => {
    if (filtro === 'ativos' && !l.ativo) return false
    if (filtro === 'pausados' && l.ativo) return false
    return true
  })

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div>
          <div style={{ fontSize:'9.5px', fontWeight:700, letterSpacing:'0.18em', textTransform:'uppercase', color:'rgba(0,212,255,0.5)', marginBottom:4 }}>Rastreamento</div>
          <h2 style={{ fontFamily:"'Outfit',sans-serif", fontSize:'22px', fontWeight:800, color:C.t1 }}>DS Track</h2>
          <p style={{ fontSize:'13px', color:C.t2, marginTop:3 }}>{links.length} links · {totalCliques} cliques totais</p>
        </div>
        <button onClick={() => setNovoModal(true)}
          style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 18px', borderRadius:14, border:'none', cursor:'pointer', background:`linear-gradient(135deg,${C.cyan},#0099cc)`, color:'#060912', fontSize:13, fontWeight:700, fontFamily:'inherit', boxShadow:'0 4px 20px rgba(0,212,255,0.3)' }}>
          <Plus size={14}/> Novo Link
        </button>
      </div>

      {/* KPIs */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10 }}>
        {[
          { label:'Links criados', value:links.length,   color:C.cyan,   icon:'🔗' },
          { label:'Ativos',        value:ativos,          color:C.neon,   icon:'✅' },
          { label:'Cliques totais',value:totalCliques,    color:C.amber,  icon:'👆' },
          { label:'Conversões',    value:links.filter(l=>l.tipo==='checkout'&&l.cliques>0).length, color:C.purple, icon:'💳' },
        ].map(k => (
          <div key={k.label} style={{ background:C.bg, border:`1px solid ${C.border}`, borderRadius:14, padding:'14px 16px', display:'flex', alignItems:'center', gap:12 }}>
            <span style={{ fontSize:20 }}>{k.icon}</span>
            <div>
              <div style={{ fontSize:20, fontWeight:800, color:k.color, fontFamily:"'Outfit',sans-serif" }}>{k.value}</div>
              <div style={{ fontSize:11, color:C.t3 }}>{k.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div style={{ display:'flex', gap:6 }}>
        {[['todos','Todos'],['ativos','Ativos'],['pausados','Pausados']].map(([k,l]) => (
          <button key={k} onClick={() => setFiltro(k)} style={{ padding:'6px 14px', borderRadius:9, fontSize:11.5, fontWeight:600, fontFamily:'inherit', background: filtro===k?'rgba(0,255,136,0.1)':'transparent', border:`1px solid ${filtro===k?'rgba(0,255,136,0.25)':C.border}`, color: filtro===k?C.neon:C.t3, cursor:'pointer', transition:'all .15s' }}>{l}</button>
        ))}
      </div>

      {/* Grid */}
      {filtrados.length > 0 ? (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))', gap:14 }}>
          {filtrados.map(link => {
            const lead = link.leadId ? leads.find(l => l.id === link.leadId) : null
            return (
              <LinkCard key={link.id} link={link} lead={lead}
                onCopy={onCopy}
                onDelete={deleteLink}
                onToggle={toggleLink}
                onSimulateClick={simulateClick}
                navigate={navigate}
              />
            )
          })}
        </div>
      ) : (
        <div style={{ textAlign:'center', padding:'48px 24px', color:C.t3 }}>
          <div style={{ fontSize:32, marginBottom:12 }}>🔗</div>
          <div style={{ fontSize:14, color:C.t2 }}>Nenhum link encontrado</div>
        </div>
      )}

      {novoModal && <NovoLinkModal onClose={() => setNovoModal(false)} onSave={addLink} leads={leads}/>}
    </div>
  )
}
