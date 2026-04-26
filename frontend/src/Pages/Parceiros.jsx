// ─────────────────────────────────────────────────────────────────
//  Parceiros.jsx — Portal de Parceiros / White Label
// ─────────────────────────────────────────────────────────────────
import { useState } from 'react'
import {
  Handshake, Globe, Users, Zap, Settings, TrendingUp,
  Plus, Search, Filter, MoreHorizontal, CheckCircle2,
  ExternalLink, Copy, Shield, Star, ChevronRight,
  CreditCard, BarChart2, Layout, Package, Eye,
  DollarSign, ArrowUpRight,
} from 'lucide-react'

const C = {
  neon:'#00FF88', cyan:'#00d4ff', amber:'#ffb547', purple:'#b47aff',
  rose:'#ff6b9d', red:'#ff6060', bg:'#070b14',
  card:'rgba(12,17,32,0.9)', border:'rgba(255,255,255,0.07)',
  t1:'#e2e8f8', t2:'#7888a8', t3:'#3e4a60',
}

const CONTAS = [
  { id:1, nome:'Agência Digital Pro', dominio:'plataforma.agenciadigitalpro.com.br', plano:'Enterprise', status:'ativa', usuarios:12, maxUsuarios:20, conversas:1847, maxConversas:5000, receita:'R$ 1.890/mês', modulos:['CRM','Conversas','Automações','IA','DS Voice'], branding:true, cor:'#00FF88', ini:'AD' },
  { id:2, nome:'Consultoria Comercial MK', dominio:'crm.consultoriamk.com', plano:'Pro', status:'ativa', usuarios:5, maxUsuarios:10, conversas:623, maxConversas:2000, receita:'R$ 790/mês', modulos:['CRM','Conversas','Automações'], branding:true, cor:'#00d4ff', ini:'MK' },
  { id:3, nome:'Startup FastGrow', dominio:'—', plano:'Básico', status:'trial', usuarios:2, maxUsuarios:3, conversas:87, maxConversas:500, receita:'R$ 0 (trial)', modulos:['CRM','Conversas'], branding:false, cor:'#ffb547', ini:'FG' },
  { id:4, nome:'Escritório Jurídico Alves', dominio:'clientes.alvesjuridico.adv.br', plano:'Pro', status:'ativa', usuarios:8, maxUsuarios:10, conversas:412, maxConversas:2000, receita:'R$ 790/mês', modulos:['CRM','Conversas','Automações'], branding:true, cor:'#b47aff', ini:'AJ' },
  { id:5, nome:'Imobiliária Panorama', dominio:'—', plano:'Pro', status:'suspensa', usuarios:6, maxUsuarios:10, conversas:0, maxConversas:2000, receita:'R$ 0 (suspensa)', modulos:['CRM','Conversas'], branding:false, cor:'#ff6b9d', ini:'IP' },
]

const PLANOS = [
  { nome:'Básico', preco:'R$ 197/mês', comissao:'20%', cor:C.t2, recursos:['3 usuários','500 conversas/mês','CRM + Conversas','Suporte por e-mail'] },
  { nome:'Pro', preco:'R$ 497/mês', comissao:'25%', cor:C.cyan, recursos:['10 usuários','2.000 conversas/mês','+ Automações','Suporte prioritário'] },
  { nome:'Enterprise', preco:'R$ 1.490/mês', comissao:'30%', cor:C.neon, recursos:['Usuários ilimitados','5.000 conversas/mês','+ IA e DS Voice','Suporte 24h + CSM'] },
]

const STATUS_CFG = {
  ativa:    { color:C.neon,   label:'Ativa',    bg:'rgba(0,255,136,0.12)',  border:'rgba(0,255,136,0.25)' },
  trial:    { color:C.amber,  label:'Trial',    bg:'rgba(255,181,71,0.12)', border:'rgba(255,181,71,0.25)' },
  suspensa: { color:C.red,    label:'Suspensa', bg:'rgba(255,80,80,0.12)',  border:'rgba(255,80,80,0.25)' },
}

function ProgressBar({ value, max, color }) {
  const pct = Math.min(100, (value/max)*100)
  const danger = pct > 85
  return (
    <div style={{ height:4, borderRadius:4, background:'rgba(255,255,255,0.06)', overflow:'hidden', marginTop:4 }}>
      <div style={{ height:'100%', borderRadius:4, width:`${pct}%`, background:danger?`linear-gradient(90deg,${C.amber},${C.red})`:color, transition:'width .5s', boxShadow:danger?`0 0 6px ${C.amber}`:`0 0 6px ${color}66` }}/>
    </div>
  )
}

function ContaCard({ conta }) {
  const st = STATUS_CFG[conta.status]
  return (
    <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:18, padding:20, transition:'all .2s', cursor:'pointer' }}
      onMouseEnter={e => { e.currentTarget.style.borderColor=`${conta.cor}28`; e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 12px 40px rgba(0,0,0,0.5)' }}
      onMouseLeave={e => { e.currentTarget.style.borderColor=C.border; e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='none' }}>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-start', gap:12, marginBottom:16 }}>
        <div style={{ width:44, height:44, borderRadius:14, background:`${conta.cor}20`, border:`1px solid ${conta.cor}35`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, fontWeight:800, color:conta.cor, flexShrink:0 }}>
          {conta.ini}
        </div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
            <p style={{ fontSize:14, fontWeight:700, color:C.t1, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{conta.nome}</p>
            <span style={{ fontSize:9, fontWeight:800, padding:'2px 6px', borderRadius:5, background:st.bg, color:st.color, border:`1px solid ${st.border}`, textTransform:'uppercase', letterSpacing:'0.06em', whiteSpace:'nowrap' }}>{st.label}</span>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:6 }}>
            {conta.dominio !== '—' ? (
              <>
                <Globe size={10} style={{ color:C.t3 }}/>
                <p style={{ fontSize:11, color:C.t3, fontFamily:"'JetBrains Mono',monospace", whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{conta.dominio}</p>
              </>
            ) : (
              <p style={{ fontSize:11, color:C.t3 }}>Sem domínio personalizado</p>
            )}
          </div>
        </div>
        <button style={{ width:28, height:28, borderRadius:8, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:C.t3, flexShrink:0 }}>
          <MoreHorizontal size={13}/>
        </button>
      </div>

      {/* Plano + receita */}
      <div style={{ display:'flex', gap:8, marginBottom:14 }}>
        <div style={{ flex:1, padding:'8px 12px', borderRadius:10, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
          <p style={{ fontSize:9, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.1em', color:C.t3, marginBottom:3 }}>Plano</p>
          <p style={{ fontSize:13, fontWeight:700, color:C.t1 }}>{conta.plano}</p>
        </div>
        <div style={{ flex:1, padding:'8px 12px', borderRadius:10, background:'rgba(0,255,136,0.05)', border:'1px solid rgba(0,255,136,0.12)' }}>
          <p style={{ fontSize:9, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.1em', color:'rgba(0,255,136,0.5)', marginBottom:3 }}>Receita</p>
          <p style={{ fontSize:13, fontWeight:700, color:C.neon }}>{conta.receita}</p>
        </div>
      </div>

      {/* Usage */}
      <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:14 }}>
        <div>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:3 }}>
            <span style={{ fontSize:10.5, color:C.t2 }}>Usuários</span>
            <span style={{ fontSize:10.5, fontWeight:600, color:C.t1 }}>{conta.usuarios} / {conta.maxUsuarios}</span>
          </div>
          <ProgressBar value={conta.usuarios} max={conta.maxUsuarios} color={conta.cor}/>
        </div>
        <div>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:3 }}>
            <span style={{ fontSize:10.5, color:C.t2 }}>Conversas este mês</span>
            <span style={{ fontSize:10.5, fontWeight:600, color:C.t1 }}>{conta.conversas.toLocaleString()} / {conta.maxConversas.toLocaleString()}</span>
          </div>
          <ProgressBar value={conta.conversas} max={conta.maxConversas} color={conta.cor}/>
        </div>
      </div>

      {/* Módulos */}
      <div style={{ display:'flex', gap:5, flexWrap:'wrap', marginBottom:14 }}>
        {conta.modulos.map(m => (
          <span key={m} style={{ fontSize:10, padding:'3px 8px', borderRadius:6, background:'rgba(255,255,255,0.05)', color:C.t2, border:'1px solid rgba(255,255,255,0.08)' }}>{m}</span>
        ))}
        {conta.branding && <span style={{ fontSize:10, padding:'3px 8px', borderRadius:6, background:'rgba(0,212,255,0.1)', color:C.cyan, border:'1px solid rgba(0,212,255,0.2)' }}>White Label</span>}
      </div>

      {/* Actions */}
      <div style={{ display:'flex', gap:8 }}>
        <button style={{ flex:1, padding:'8px', borderRadius:10, border:'1px solid rgba(0,255,136,0.2)', background:'rgba(0,255,136,0.08)', color:C.neon, fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit', display:'flex', alignItems:'center', justifyContent:'center', gap:6, transition:'all .15s' }}
          onMouseEnter={e => { e.currentTarget.style.background='rgba(0,255,136,0.15)' }}
          onMouseLeave={e => { e.currentTarget.style.background='rgba(0,255,136,0.08)' }}>
          <Settings size={12}/> Gerenciar
        </button>
        <button style={{ width:36, height:36, borderRadius:10, border:'1px solid rgba(255,255,255,0.08)', background:'rgba(255,255,255,0.04)', color:C.t2, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', transition:'all .15s' }}
          onMouseEnter={e => { e.currentTarget.style.color=C.t1 }}
          onMouseLeave={e => { e.currentTarget.style.color=C.t2 }}>
          <ExternalLink size={13}/>
        </button>
      </div>
    </div>
  )
}

export default function Parceiros() {
  const [tab, setTab]     = useState('contas')
  const [search, setSearch] = useState('')

  const totalReceita = 'R$ 3.470/mês'
  const totalAtivas  = CONTAS.filter(c=>c.status==='ativa').length

  return (
    <div>
      {/* ── Header ── */}
      <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <div style={{ fontSize:'9px', fontWeight:700, letterSpacing:'0.2em', textTransform:'uppercase', color:'rgba(255,107,157,0.6)', marginBottom:5 }}>Portal de Parceiros</div>
          <h2 style={{ fontFamily:"'Outfit',sans-serif", fontSize:24, fontWeight:800, color:C.t1, letterSpacing:'-0.02em' }}>Parceiros & White Label</h2>
          <p style={{ fontSize:13, color:C.t2, marginTop:3 }}>Gerencie contas de clientes revendedores, planos e personalização de marca.</p>
        </div>
        <button style={{ display:'flex', alignItems:'center', gap:8, padding:'9px 18px', borderRadius:12, border:'none', cursor:'pointer', background:'linear-gradient(135deg,#ff6b9d,#e84393)', color:'#fff', fontSize:13, fontWeight:700, fontFamily:'inherit', boxShadow:'0 4px 20px rgba(255,107,157,0.35)', transition:'all .2s' }}
          onMouseEnter={e => { e.currentTarget.style.boxShadow='0 6px 28px rgba(255,107,157,0.5)'; e.currentTarget.style.transform='translateY(-1px)' }}
          onMouseLeave={e => { e.currentTarget.style.boxShadow='0 4px 20px rgba(255,107,157,0.35)'; e.currentTarget.style.transform='none' }}>
          <Plus size={14}/> Nova Conta
        </button>
      </div>

      {/* ── Stats ── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:24 }}>
        {[
          { label:'Contas Ativas',    value:totalAtivas,    icon:CheckCircle2, color:C.neon,  sub:'Faturando atualmente' },
          { label:'Receita Recorrente',value:totalReceita,  icon:DollarSign,   color:C.amber, sub:'Comissão do mês' },
          { label:'Total de Usuários', value:'33',          icon:Users,        color:C.cyan,  sub:'Nas contas ativas' },
          { label:'Conversas / Mês',   value:'2.969',       icon:BarChart2,    color:C.purple,sub:'Agregado das contas' },
        ].map((s,i) => (
          <div key={i} style={{ background:C.card, border:'1px solid rgba(255,255,255,0.07)', borderRadius:16, padding:'16px 18px', display:'flex', alignItems:'center', gap:12, transition:'all .2s' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor=`${s.color}25` }}
            onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.07)' }}>
            <div style={{ width:40, height:40, borderRadius:12, background:`${s.color}15`, border:`1px solid ${s.color}28`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <s.icon size={17} style={{ color:s.color }}/>
            </div>
            <div>
              <p style={{ fontSize:20, fontWeight:800, color:C.t1, fontFamily:"'Outfit',sans-serif", lineHeight:1 }}>{s.value}</p>
              <p style={{ fontSize:11, fontWeight:600, color:s.color, marginTop:1 }}>{s.label}</p>
              <p style={{ fontSize:10, color:C.t3, marginTop:1 }}>{s.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Tabs ── */}
      <div style={{ display:'flex', gap:4, marginBottom:20, borderBottom:'1px solid rgba(255,255,255,0.07)', paddingBottom:0 }}>
        {[['contas','Contas'],['planos','Planos & Comissões'],['branding','Branding & White Label']].map(([k,l]) => (
          <button key={k} onClick={() => setTab(k)} style={{ padding:'10px 16px', borderRadius:'10px 10px 0 0', border:'none', background:'transparent', color:tab===k?C.neon:C.t2, fontSize:13, fontWeight:tab===k?700:500, cursor:'pointer', fontFamily:'inherit', borderBottom:tab===k?`2px solid ${C.neon}`:'2px solid transparent', transition:'all .15s', marginBottom:-1 }}>
            {l}
          </button>
        ))}
        <div style={{ flex:1 }}/>
        {tab === 'contas' && (
          <div style={{ display:'flex', alignItems:'center', gap:8, padding:'6px 12px', borderRadius:10, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)', marginBottom:4 }}>
            <Search size={12} style={{ color:C.t3 }}/>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar conta..." style={{ background:'none', border:'none', outline:'none', fontSize:12, color:C.t1, fontFamily:'inherit', width:140 }}/>
          </div>
        )}
      </div>

      {/* ── Tab: Contas ── */}
      {tab === 'contas' && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(340px,1fr))', gap:16 }}>
          {CONTAS.filter(c => !search||c.nome.toLowerCase().includes(search.toLowerCase())).map(c => (
            <ContaCard key={c.id} conta={c}/>
          ))}
        </div>
      )}

      {/* ── Tab: Planos ── */}
      {tab === 'planos' && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16 }}>
          {PLANOS.map(p => (
            <div key={p.nome} style={{ background:C.card, border:`1px solid ${p.cor}28`, borderRadius:18, padding:24, position:'relative', overflow:'hidden' }}>
              <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,transparent,${p.cor},transparent)` }}/>
              <p style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.15em', color:p.cor, marginBottom:8 }}>{p.nome}</p>
              <p style={{ fontSize:28, fontWeight:800, color:C.t1, fontFamily:"'Outfit',sans-serif", lineHeight:1, marginBottom:4 }}>{p.preco}</p>
              <div style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'4px 10px', borderRadius:8, background:`${p.cor}15`, border:`1px solid ${p.cor}28`, marginBottom:20 }}>
                <DollarSign size={11} style={{ color:p.cor }}/>
                <p style={{ fontSize:12, fontWeight:700, color:p.cor }}>Comissão: {p.comissao}</p>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {p.recursos.map(r => (
                  <div key={r} style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <CheckCircle2 size={13} style={{ color:p.cor, flexShrink:0 }}/>
                    <span style={{ fontSize:12.5, color:C.t2 }}>{r}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Tab: Branding ── */}
      {tab === 'branding' && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
          {[
            { title:'Logo & Marca', desc:'Upload do logotipo da empresa parceira. Substitui o logo padrão em toda a interface.', icon:Layout, color:C.neon, available:true },
            { title:'Cores & Tema', desc:'Paleta de cores personalizada. Defina cor primária, acentos e modo de exibição.', icon:Package, color:C.cyan, available:true },
            { title:'Domínio Personalizado', desc:'Configure um domínio ou subdomínio exclusivo para o cliente. SSL automático incluso.', icon:Globe, color:C.purple, available:true },
            { title:'E-mails Personalizados', desc:'Templates de e-mail com a marca do parceiro. Enviados pelo domínio dele.', icon:Settings, color:C.amber, available:false },
          ].map(item => (
            <div key={item.title} style={{ background:C.card, border:`1px solid ${item.available?item.color+'25':C.border}`, borderRadius:16, padding:20, display:'flex', gap:16, alignItems:'flex-start', opacity:item.available?1:.65 }}>
              <div style={{ width:44, height:44, borderRadius:13, background:`${item.color}15`, border:`1px solid ${item.color}25`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                <item.icon size={19} style={{ color:item.color }}/>
              </div>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
                  <p style={{ fontSize:14, fontWeight:700, color:C.t1 }}>{item.title}</p>
                  {!item.available && <span style={{ fontSize:9, fontWeight:800, padding:'2px 6px', borderRadius:5, background:'rgba(255,181,71,0.12)', color:C.amber, border:'1px solid rgba(255,181,71,0.25)', textTransform:'uppercase' }}>Em breve</span>}
                </div>
                <p style={{ fontSize:12.5, color:C.t2, lineHeight:1.5 }}>{item.desc}</p>
                {item.available && (
                  <button style={{ marginTop:12, padding:'7px 14px', borderRadius:9, border:`1px solid ${item.color}30`, background:`${item.color}10`, color:item.color, fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit', transition:'all .15s' }}
                    onMouseEnter={e => { e.currentTarget.style.background=`${item.color}20` }}
                    onMouseLeave={e => { e.currentTarget.style.background=`${item.color}10` }}>
                    Configurar →
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
