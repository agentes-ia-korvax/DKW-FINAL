// ─────────────────────────────────────────────────────────────────
//  Ligacoes.jsx — Central de Ligações VoIP Premium
//  v5: Timer real de chamada + registro automático na timeline
// ─────────────────────────────────────────────────────────────────
import { useState, useEffect, useRef } from 'react'
import {
  Phone, PhoneCall, PhoneMissed, PhoneOff, PhoneIncoming,
  Mic, MicOff, Volume2, Clock, Play,
  Search, Plus, MoreHorizontal,
  Users, Headphones, MessageSquare, ArrowUpRight,
  FileText, X, ExternalLink, Activity,
} from 'lucide-react'
import { getLeadById, PIPELINE_ETAPAS, formatCurrency, useEntity } from '../store/entityStore'
import { useNavigateTo, useNavCtx, useClearNavCtx } from '../store/navStore'
import LeadTimeline from '../components/shared/LeadTimeline'

const C = {
  neon:'#00FF88', cyan:'#00d4ff', amber:'#ffb547', purple:'#b47aff',
  rose:'#ff6b9d', red:'#ff6060', bg:'#070b14',
  card:'rgba(12,17,32,0.9)', border:'rgba(255,255,255,0.07)',
  t1:'#e2e8f8', t2:'#7888a8', t3:'#3e4a60',
}

const TIPO_CFG = {
  realizada: { icon:PhoneCall,     color:C.neon,  label:'Realizada',  bg:'rgba(0,255,136,0.1)' },
  recebida:  { icon:PhoneIncoming, color:C.cyan,  label:'Recebida',   bg:'rgba(0,212,255,0.1)' },
  perdida:   { icon:PhoneMissed,   color:C.red,   label:'Perdida',    bg:'rgba(255,80,80,0.1)' },
}

// Histórico vinculado ao entityStore via leadId
const HISTORICO = [
  { id:1, tipo:'realizada', leadId:'l1', contato:'Maria Silva',    empresa:'Fintech X LTDA',    numero:'+55 (11) 9 9999-0001', duracao:'08:34', hora:'14:32', status:'gravada', agente:'Ana L.',   notas:'Demonstração do produto. Cliente muito interessada.' },
  { id:2, tipo:'perdida',   leadId:'l2', contato:'Carlos Rocha',   empresa:'Distribuidora Nac.',numero:'+55 (31) 9 7777-0003', duracao:'—',     hora:'13:48', status:null,      agente:'—',        notas:'' },
  { id:3, tipo:'perdida',   leadId:'l5', contato:'Fernanda Costa', empresa:'Ed-Tech Futuro',    numero:'+55 (51) 9 6666-0004', duracao:'—',     hora:'11:20', status:null,      agente:'—',        notas:'' },
  { id:4, tipo:'realizada', leadId:'l4', contato:'Roberto Alves',  empresa:'Construtora Alfa',  numero:'+55 (41) 9 5555-0005', duracao:'22:10', hora:'10:05', status:'gravada', agente:'Pedro T.', notas:'Discussão de cláusulas contratuais. Aguardar jurídico.' },
  { id:5, tipo:'recebida',  leadId:'l3', contato:'Juliana Matos',  empresa:'FitLife Gyms',      numero:'+55 (21) 9 8888-0002', duracao:'04:15', hora:'09:30', status:'gravada', agente:'Ana L.',   notas:'Confirmação de pagamento e início da implementação.' },
  { id:6, tipo:'perdida',   leadId:null, contato:'Pedro Almeida',  empresa:'E-commerce Plus',   numero:'+55 (11) 9 4444-0006', duracao:'—',     hora:'08:55', status:null,      agente:'—',        notas:'' },
  { id:7, tipo:'realizada', leadId:'l6', contato:'Ana Sousa',      empresa:'Startup SaaS BR',   numero:'+55 (11) 9 3333-0007', duracao:'15:48', hora:'08:30', status:'gravada', agente:'João S.',  notas:'Onboarding inicial. Próximos passos definidos.' },
]

const FILA = [
  { id:1, contato:'Lucas Martins', empresa:'Agência Digital Pro', numero:'+55 (11) 9 1111-0010', espera:'3 min', prioridade:'alta' },
  { id:2, contato:'Sara Oliveira', empresa:'Clínica Bem Estar',   numero:'+55 (21) 9 2222-0011', espera:'7 min', prioridade:'normal' },
]

// ── Discador ──────────────────────────────────────────────────────
function DiscadorPanel({ active, onHangup, onCall, leadAtivo }) {
  const [numero, setNumero] = useState(leadAtivo?.telefone ?? '')
  const [muted, setMuted]   = useState(false)
  const [speaker, setSpeaker] = useState(true)
  const [elapsed, setElapsed] = useState(0)
  const timerRef = useRef(null)

  useEffect(() => {
    if (active) {
      setElapsed(0)
      timerRef.current = setInterval(() => setElapsed(s => s + 1), 1000)
    } else {
      clearInterval(timerRef.current)
      setElapsed(0)
    }
    return () => clearInterval(timerRef.current)
  }, [active])

  const fmt = (s) => {
    const m = Math.floor(s / 60).toString().padStart(2, '0')
    const ss = (s % 60).toString().padStart(2, '0')
    return m + ':' + ss
  }
  const digits = [
    ['1','',''],['2','ABC',''],['3','DEF',''],
    ['4','GHI',''],['5','JKL',''],['6','MNO',''],
    ['7','PQRS',''],['8','TUV',''],['9','WXYZ',''],
    ['*','',''],['0','+',''],['#','',''],
  ]

  return (
    <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:20, padding:24, display:'flex', flexDirection:'column', alignItems:'center', gap:14 }}>
      <div style={{ textAlign:'center' }}>
        <p style={{ fontSize:10, fontWeight:700, letterSpacing:'0.16em', textTransform:'uppercase', color:'rgba(0,212,255,0.5)', marginBottom:6 }}>Discador VoIP</p>
        {active ? (
          <>
            <p style={{ fontSize:15, fontWeight:700, color:C.t1 }}>{leadAtivo?.nome ?? 'Em chamada'}</p>
            <p style={{ fontSize:11.5, color:C.t2 }}>{leadAtivo?.empresa ?? ''}</p>
            <div style={{ display:'flex', alignItems:'center', gap:6, justifyContent:'center', marginTop:8 }}>
              <span style={{ width:6, height:6, borderRadius:'50%', background:C.neon, display:'inline-block', boxShadow:`0 0 6px ${C.neon}`, animation:'pulse 1.5s ease-in-out infinite' }}/>
              <span style={{ fontSize:14, fontWeight:700, color:C.neon, fontFamily:"'JetBrains Mono',monospace" }}>{fmt(elapsed)}</span>
            </div>
          </>
        ) : (
          <p style={{ fontSize:11.5, color:C.t3 }}>{leadAtivo ? `Ligar para ${leadAtivo.nome}` : 'Digite o número para ligar'}</p>
        )}
      </div>

      <div style={{ width:'100%', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:12, padding:'10px 16px', textAlign:'center' }}>
        <p style={{ fontSize:18, fontWeight:300, color:C.t1, fontFamily:"'JetBrains Mono',monospace", letterSpacing:'0.08em', minHeight:26 }}>
          {numero || <span style={{ color:C.t3 }}>+55</span>}
        </p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:7, width:'100%' }}>
        {digits.map(([d, sub], i) => (
          <button key={i} onClick={() => setNumero(n => n + d)}
            style={{ padding:'11px 8px', borderRadius:11, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)', cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:1, transition:'all .15s', color:C.t1 }}
            onMouseEnter={e => { e.currentTarget.style.background='rgba(0,255,136,0.08)'; e.currentTarget.style.borderColor='rgba(0,255,136,0.2)' }}
            onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor='rgba(255,255,255,0.07)' }}>
            <span style={{ fontSize:16, fontWeight:500, lineHeight:1, fontFamily:"'JetBrains Mono',monospace" }}>{d}</span>
            {sub && <span style={{ fontSize:8, letterSpacing:'0.1em', color:C.t3, fontWeight:600 }}>{sub}</span>}
          </button>
        ))}
      </div>

      {active && (
        <div style={{ display:'flex', gap:8, width:'100%' }}>
          <button onClick={() => setMuted(m=>!m)}
            style={{ flex:1, padding:'9px', borderRadius:11, background:muted?'rgba(255,80,80,0.15)':'rgba(255,255,255,0.05)', border:`1px solid ${muted?'rgba(255,80,80,0.3)':'rgba(255,255,255,0.08)'}`, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:5, color:muted?C.red:C.t2, fontSize:11.5, fontWeight:600, fontFamily:'inherit', transition:'all .2s' }}>
            {muted ? <MicOff size={13}/> : <Mic size={13}/>} {muted?'Mudo':'Microfone'}
          </button>
          <button onClick={() => setSpeaker(s=>!s)}
            style={{ flex:1, padding:'9px', borderRadius:11, background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.08)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:5, color:C.t2, fontSize:11.5, fontWeight:600, fontFamily:'inherit' }}>
            <Volume2 size={13}/> Alto-falante
          </button>
        </div>
      )}

      <button onClick={active ? () => onHangup(elapsed) : () => onCall(numero)}
        style={{ width:'100%', padding:'13px', borderRadius:13, border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8, fontSize:13.5, fontWeight:700, fontFamily:'inherit', transition:'all .2s',
          background: active ? `linear-gradient(135deg,${C.red},#cc3333)` : `linear-gradient(135deg,${C.neon},#00d4aa)`,
          color: active ? '#fff' : '#060912',
          boxShadow: active ? `0 4px 20px rgba(255,80,80,0.4)` : `0 4px 20px rgba(0,255,136,0.4)` }}>
        {active ? <><PhoneOff size={15}/> Encerrar</> : <><Phone size={15}/> Ligar</>}
      </button>

      <div style={{ width:'100%', display:'flex', alignItems:'center', gap:8, padding:'7px 12px', borderRadius:10, background:'rgba(0,255,136,0.05)', border:'1px solid rgba(0,255,136,0.12)' }}>
        <span style={{ width:7, height:7, borderRadius:'50%', background:C.neon, flexShrink:0, boxShadow:`0 0 6px ${C.neon}` }}/>
        <span style={{ fontSize:11, color:'rgba(0,255,136,0.7)', fontWeight:500 }}>Linha VoIP ativa · +55 (11) 3000-0000</span>
      </div>
    </div>
  )
}

// ── Linha de histórico ────────────────────────────────────────────
function HistoricoRow({ chamada, selecionada, onSelect, navigate }) {
  const cfg    = TIPO_CFG[chamada.tipo]
  const CfgIcon = cfg.icon
  const lead   = chamada.leadId ? getLeadById(chamada.leadId) : null
  const etapa  = lead ? PIPELINE_ETAPAS[lead.pipelineEtapa] : null

  return (
    <div
      onClick={() => onSelect(chamada)}
      style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 16px', background:selecionada?'rgba(0,255,136,0.05)':C.card, border:`1px solid ${selecionada?'rgba(0,255,136,0.22)':C.border}`, borderRadius:14, transition:'all .18s', cursor:'pointer', position:'relative' }}
      onMouseEnter={e => { if(!selecionada) e.currentTarget.style.borderColor='rgba(0,255,136,0.12)' }}
      onMouseLeave={e => { if(!selecionada) e.currentTarget.style.borderColor=C.border }}>

      {selecionada && <div style={{ position:'absolute', left:0, top:0, bottom:0, width:3, background:C.neon, borderRadius:'14px 0 0 14px' }}/>}

      <div style={{ width:38, height:38, borderRadius:12, background:cfg.bg, border:`1px solid ${cfg.color}25`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
        <CfgIcon size={16} style={{ color:cfg.color }}/>
      </div>

      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:7, marginBottom:3 }}>
          <p style={{ fontSize:13, fontWeight:600, color:C.t1 }}>{chamada.contato}</p>
          <span style={{ fontSize:9, fontWeight:700, padding:'2px 6px', borderRadius:5, background:cfg.bg, color:cfg.color, border:`1px solid ${cfg.color}25`, textTransform:'uppercase', letterSpacing:'0.05em' }}>{cfg.label}</span>
          {chamada.status==='gravada' && <span style={{ fontSize:9, fontWeight:700, padding:'2px 6px', borderRadius:5, background:'rgba(0,212,255,0.1)', color:C.cyan, border:'1px solid rgba(0,212,255,0.25)', textTransform:'uppercase', letterSpacing:'0.05em' }}>● Grav.</span>}
          {lead && etapa && <span style={{ fontSize:9, fontWeight:600, padding:'2px 6px', borderRadius:5, background:`${etapa.color}12`, color:etapa.color, border:`1px solid ${etapa.color}28`, whiteSpace:'nowrap' }}>{etapa.label}</span>}
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
          <span style={{ fontSize:11, color:C.t2 }}>{chamada.empresa}</span>
          <span style={{ fontSize:10, color:C.t3 }}>·</span>
          <span style={{ fontSize:10.5, color:C.t3, fontFamily:"'JetBrains Mono',monospace" }}>{chamada.numero}</span>
          {lead && <span style={{ fontSize:10, color:C.neon, fontWeight:600 }}>{formatCurrency(lead.dealValue)}</span>}
        </div>
      </div>

      <div style={{ textAlign:'right', flexShrink:0 }}>
        <p style={{ fontSize:12, fontWeight:600, color:chamada.tipo==='perdida'?C.red:C.t2, fontFamily:"'JetBrains Mono',monospace" }}>{chamada.duracao}</p>
        <p style={{ fontSize:10, color:C.t3, marginTop:2 }}>{chamada.hora}</p>
      </div>

      {/* Ações rápidas inline */}
      <div style={{ display:'flex', gap:5, flexShrink:0 }}>
        {chamada.status==='gravada' && (
          <button onClick={e=>{e.stopPropagation()}} title="Ouvir gravação" style={{ width:30, height:30, borderRadius:9, background:'rgba(0,212,255,0.1)', border:'1px solid rgba(0,212,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:C.cyan, transition:'all .15s' }}
            onMouseEnter={e=>{e.currentTarget.style.background='rgba(0,212,255,0.2)'}}
            onMouseLeave={e=>{e.currentTarget.style.background='rgba(0,212,255,0.1)'}}>
            <Play size={11}/>
          </button>
        )}
        {chamada.tipo==='perdida' && (
          <button onClick={e=>{e.stopPropagation()}} title="Retornar chamada" style={{ width:30, height:30, borderRadius:9, background:'rgba(0,255,136,0.1)', border:'1px solid rgba(0,255,136,0.2)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:C.neon, transition:'all .15s' }}
            onMouseEnter={e=>{e.currentTarget.style.background='rgba(0,255,136,0.2)'}}
            onMouseLeave={e=>{e.currentTarget.style.background='rgba(0,255,136,0.1)'}}>
            <PhoneCall size={11}/>
          </button>
        )}
        {lead?.convId && (
          <button onClick={e=>{e.stopPropagation();navigate('conversas',{convId:lead.convId})}} title="Abrir conversa" style={{ width:30, height:30, borderRadius:9, background:'rgba(0,255,136,0.06)', border:'1px solid rgba(0,255,136,0.15)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:C.neon, transition:'all .15s' }}
            onMouseEnter={e=>{e.currentTarget.style.background='rgba(0,255,136,0.16)'}}
            onMouseLeave={e=>{e.currentTarget.style.background='rgba(0,255,136,0.06)'}}>
            <MessageSquare size={11}/>
          </button>
        )}
        {lead?.dealId && (
          <button onClick={e=>{e.stopPropagation();navigate('negocios',{dealId:lead.dealId})}} title="Abrir no CRM" style={{ width:30, height:30, borderRadius:9, background:'rgba(0,212,255,0.06)', border:'1px solid rgba(0,212,255,0.15)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:C.cyan, transition:'all .15s' }}
            onMouseEnter={e=>{e.currentTarget.style.background='rgba(0,212,255,0.16)'}}
            onMouseLeave={e=>{e.currentTarget.style.background='rgba(0,212,255,0.06)'}}>
            <ArrowUpRight size={11}/>
          </button>
        )}
      </div>
    </div>
  )
}

// ── Painel lateral do lead selecionado ────────────────────────────
function LeadPanel({ chamada, navigate, onClose }) {
  const [tab, setTab] = useState('info') // 'info' | 'timeline' | 'notas'
  const lead  = chamada?.leadId ? getLeadById(chamada.leadId) : null
  const etapa = lead ? PIPELINE_ETAPAS[lead.pipelineEtapa] : null
  const cfg   = TIPO_CFG[chamada?.tipo ?? 'realizada']

  return (
    <div style={{ width:280, flexShrink:0, background:C.card, border:`1px solid ${C.border}`, borderRadius:20, display:'flex', flexDirection:'column', overflow:'hidden' }}>

      {/* Header do painel */}
      <div style={{ padding:'16px 18px 12px', borderBottom:`1px solid ${C.border}`, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div>
          <p style={{ fontSize:9.5, fontWeight:700, letterSpacing:'0.14em', textTransform:'uppercase', color:'rgba(0,255,136,0.4)', marginBottom:4 }}>DETALHES DA CHAMADA</p>
          <p style={{ fontSize:14, fontWeight:700, color:C.t1 }}>{chamada?.contato ?? '—'}</p>
        </div>
        <button onClick={onClose} style={{ width:28, height:28, borderRadius:8, border:`1px solid ${C.border}`, background:'transparent', color:C.t3, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
          <X size={13}/>
        </button>
      </div>

      {/* Chamada info */}
      <div style={{ padding:'12px 18px', borderBottom:`1px solid ${C.border}`, display:'flex', gap:10 }}>
        <div style={{ width:40, height:40, borderRadius:12, background:cfg.bg, border:`1px solid ${cfg.color}25`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
          <cfg.icon size={17} style={{ color:cfg.color }}/>
        </div>
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:3 }}>
            <span style={{ fontSize:10.5, fontWeight:700, padding:'2px 6px', borderRadius:5, background:cfg.bg, color:cfg.color, border:`1px solid ${cfg.color}25`, textTransform:'uppercase', letterSpacing:'0.05em' }}>{cfg.label}</span>
            {chamada?.status==='gravada' && <span style={{ fontSize:9, fontWeight:700, padding:'2px 5px', borderRadius:4, background:'rgba(0,212,255,0.1)', color:C.cyan, border:'1px solid rgba(0,212,255,0.25)', textTransform:'uppercase' }}>● Gravada</span>}
          </div>
          <div style={{ fontSize:11.5, color:C.t2 }}>
            <span style={{ fontFamily:"'JetBrains Mono',monospace", marginRight:8 }}>{chamada?.duracao ?? '—'}</span>
            <span style={{ color:C.t3 }}>· {chamada?.hora}</span>
          </div>
          {chamada?.agente && chamada.agente !== '—' && <div style={{ fontSize:11, color:C.t3, marginTop:2 }}>Agente: {chamada.agente}</div>}
        </div>
      </div>

      {/* Ações cruzadas */}
      {lead && (
        <div style={{ padding:'10px 14px', borderBottom:`1px solid ${C.border}`, display:'flex', gap:6 }}>
          {lead.convId && (
            <button onClick={()=>navigate('conversas',{convId:lead.convId})} style={{ flex:1, padding:'7px 8px', borderRadius:10, background:'rgba(0,255,136,0.08)', border:'1px solid rgba(0,255,136,0.2)', color:C.neon, fontSize:10.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit', display:'flex', alignItems:'center', justifyContent:'center', gap:5, transition:'background .15s' }}
              onMouseEnter={e=>{e.currentTarget.style.background='rgba(0,255,136,0.18)'}}
              onMouseLeave={e=>{e.currentTarget.style.background='rgba(0,255,136,0.08)'}}>
              <MessageSquare size={11}/> Conversa
            </button>
          )}
          <button onClick={()=>navigate('negocios',{dealId:lead.dealId})} style={{ flex:1, padding:'7px 8px', borderRadius:10, background:'rgba(0,212,255,0.08)', border:'1px solid rgba(0,212,255,0.2)', color:C.cyan, fontSize:10.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit', display:'flex', alignItems:'center', justifyContent:'center', gap:5, transition:'background .15s' }}
            onMouseEnter={e=>{e.currentTarget.style.background='rgba(0,212,255,0.18)'}}
            onMouseLeave={e=>{e.currentTarget.style.background='rgba(0,212,255,0.08)'}}>
            <ArrowUpRight size={11}/> CRM
          </button>
          <button onClick={()=>navigate('central_atividades',{leadId:lead.id})} style={{ flex:1, padding:'7px 8px', borderRadius:10, background:'rgba(255,181,71,0.08)', border:'1px solid rgba(255,181,71,0.2)', color:C.amber, fontSize:10.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit', display:'flex', alignItems:'center', justifyContent:'center', gap:5, transition:'background .15s' }}
            onMouseEnter={e=>{e.currentTarget.style.background='rgba(255,181,71,0.18)'}}
            onMouseLeave={e=>{e.currentTarget.style.background='rgba(255,181,71,0.08)'}}>
            <FileText size={11}/> Atividade
          </button>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display:'flex', borderBottom:`1px solid ${C.border}`, flexShrink:0 }}>
        {[['info','Contato'],['timeline','Timeline'],['notas','Notas']].map(([k,l])=>(
          <button key={k} onClick={()=>setTab(k)} style={{ flex:1, padding:'8px 4px', fontSize:'10.5px', fontWeight:600, fontFamily:'inherit', background:'transparent', border:'none', cursor:'pointer', color:tab===k?C.neon:C.t3, borderBottom:tab===k?`2px solid ${C.neon}`:'2px solid transparent', transition:'all .15s' }}>{l}</button>
        ))}
      </div>

      {/* Conteúdo das tabs */}
      <div style={{ flex:1, overflowY:'auto', scrollbarWidth:'thin', scrollbarColor:'rgba(255,255,255,0.07) transparent' }}>

        {tab === 'info' && lead && (
          <div style={{ padding:'14px 16px', display:'flex', flexDirection:'column', gap:10 }}>
            {[
              { label:'Empresa', value:lead.empresa },
              { label:'Cargo', value:lead.cargo },
              { label:'Telefone', value:lead.telefone },
              { label:'E-mail', value:lead.email },
              { label:'Cidade', value:lead.cidade },
              { label:'Origem', value:lead.origem },
              { label:'Responsável', value:lead.responsavel },
            ].map(({label,value})=>(
              <div key={label}>
                <p style={{ fontSize:9.5, fontWeight:600, color:C.t3, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:2 }}>{label}</p>
                <p style={{ fontSize:12.5, color:C.t1 }}>{value}</p>
              </div>
            ))}
            {etapa && (
              <div style={{ padding:'10px 12px', borderRadius:10, background:`${etapa.color}10`, border:`1px solid ${etapa.color}25`, marginTop:4 }}>
                <p style={{ fontSize:9.5, fontWeight:700, color:C.t3, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:4 }}>Negócio</p>
                <p style={{ fontSize:12, color:etapa.color, fontWeight:600 }}>{etapa.label} · {formatCurrency(lead.dealValue)}</p>
                <p style={{ fontSize:11, color:C.t2, marginTop:2 }}>Score IA: {lead.temperatura}/100</p>
              </div>
            )}
          </div>
        )}

        {tab === 'timeline' && (
          <div style={{ padding:'14px 16px' }}>
            {lead ? (
              <LeadTimeline leadId={lead.id} compact={false}/>
            ) : (
              <div style={{ textAlign:'center', color:C.t3, fontSize:12, padding:'24px 0' }}>Lead sem CRM vinculado</div>
            )}
          </div>
        )}

        {tab === 'notas' && (
          <div style={{ padding:'14px 16px' }}>
            {chamada?.notas ? (
              <div style={{ padding:'12px', borderRadius:10, background:'rgba(255,255,255,0.04)', border:`1px solid ${C.border}` }}>
                <p style={{ fontSize:12.5, color:C.t2, lineHeight:1.6 }}>{chamada.notas}</p>
              </div>
            ) : (
              <p style={{ fontSize:12, color:C.t3, textAlign:'center', padding:'24px 0' }}>Sem notas nesta chamada</p>
            )}
            {lead?.notas && (
              <div style={{ marginTop:12 }}>
                <p style={{ fontSize:9.5, fontWeight:700, color:'rgba(0,255,136,0.4)', textTransform:'uppercase', letterSpacing:'0.12em', marginBottom:6 }}>Nota do Lead</p>
                <div style={{ padding:'12px', borderRadius:10, background:'rgba(0,255,136,0.04)', border:'1px solid rgba(0,255,136,0.12)' }}>
                  <p style={{ fontSize:12.5, color:C.t2, lineHeight:1.6 }}>{lead.notas}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

const LS_HIST = 'dkw_historico_calls_v5'
function loadHistorico() {
  try { const r = localStorage.getItem(LS_HIST); return r ? JSON.parse(r) : HISTORICO } catch { return HISTORICO }
}
function saveHistorico(h) { try { localStorage.setItem(LS_HIST, JSON.stringify(h)) } catch {} }

export default function Ligacoes() {
  const navigate = useNavigateTo()
  const navCtx   = useNavCtx()
  const clearNav = useClearNavCtx()
  const { addTimelineEvent, updateLead, leads } = useEntity()
  const [historico, setHistorico]       = useState(loadHistorico)
  const [activeCall, setActiveCall]     = useState(false)
  const [callStartTime, setCallStartTime] = useState(null)
  const [filter, setFilter]             = useState('todas')
  const [search, setSearch]             = useState('')
  const [chamadaSel, setChamadaSel]     = useState(null)

  // ── Consumir navCtx: leadId vindo de Conversas, Atividades, Dashboard ───────
  useEffect(() => {
    if (navCtx?.leadId) {
      // Seleciona a primeira chamada desse lead para abrir o painel lateral
      const chamada = HISTORICO.find(c => c.leadId === navCtx.leadId)
      if (chamada) setChamadaSel(chamada)
      clearNav()
    }
  }, [navCtx?.leadId]) // eslint-disable-line

  const leadDiscador = chamadaSel?.leadId ? getLeadById(chamadaSel.leadId) : null

  // Registrar chamada encerrada na timeline
  const registrarChamada = (numero, duracao) => {
    const lead = chamadaSel?.leadId ? leads.find(l => l.id === chamadaSel.leadId) : null
    const horaAtual = new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})
    const novaChamada = {
      id: Date.now(), tipo:'realizada',
      leadId: lead?.id ?? null,
      contato: lead?.nome ?? numero,
      empresa: lead?.empresa ?? '—',
      numero, duracao, hora: horaAtual,
      status:'gravada', agente:'Você', notas:''
    }
    const novoHistorico = [novaChamada, ...historico]
    setHistorico(novoHistorico)
    saveHistorico(novoHistorico)
    if (lead) {
      addTimelineEvent(lead.id, {
        type:'ligacao', icon:'📞',
        label:`Ligação realizada — ${duracao}`,
        desc:`Você · Chamada encerrada`,
        time: horaAtual, date:'Hoje', color:'#00FF88'
      })
      updateLead(lead.id, { ultimaInteracao: `Hoje · ${horaAtual}` })
    }
  }

  const perdidas   = historico.filter(c=>c.tipo==='perdida').length
  const realizadas = historico.filter(c=>c.tipo==='realizada').length

  const filtered = historico.filter(c => {
    const matchFilter = filter==='todas'||c.tipo===filter
    const matchSearch = !search||c.contato.toLowerCase().includes(search.toLowerCase())||c.empresa.toLowerCase().includes(search.toLowerCase())
    return matchFilter && matchSearch
  })

  return (
    <div>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }`}</style>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div>
          <div style={{ fontSize:'9px', fontWeight:700, letterSpacing:'0.2em', textTransform:'uppercase', color:'rgba(0,212,255,0.5)', marginBottom:4 }}>CRM · VoIP</div>
          <h2 style={{ fontFamily:"'Outfit',sans-serif", fontSize:24, fontWeight:800, color:C.t1, letterSpacing:'-0.02em' }}>Central de Ligações</h2>
          <p style={{ fontSize:13, color:C.t2, marginTop:3 }}>Discador VoIP integrado com histórico, gravações e CRM.</p>
        </div>
        <button style={{ display:'flex', alignItems:'center', gap:8, padding:'9px 18px', borderRadius:12, border:'none', cursor:'pointer', background:`linear-gradient(135deg,${C.cyan},#0099cc)`, color:'#060912', fontSize:13, fontWeight:700, fontFamily:'inherit', boxShadow:`0 4px 20px rgba(0,212,255,0.35)` }}>
          <Headphones size={14}/> Configurar Linha
        </button>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:24 }}>
        {[
          { label:'Total',  value:historico.length, icon:Phone,       color:C.neon,  sub:'Chamadas registradas' },
          { label:'Realizadas',  value:realizadas,        icon:PhoneCall,   color:C.cyan,  sub:'Saintes' },
          { label:'Perdidas',    value:perdidas,          icon:PhoneMissed, color:C.red,   sub:'Retornar urgente' },
          { label:'Tempo Total', value:'51:27',           icon:Clock,       color:C.amber, sub:'Tempo em chamada' },
        ].map((s,i) => (
          <div key={i} style={{ background:C.card, border:'1px solid rgba(255,255,255,0.07)', borderRadius:16, padding:'16px 18px', display:'flex', alignItems:'center', gap:12, transition:'all .2s' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor=`${s.color}25` }}
            onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.07)' }}>
            <div style={{ width:40, height:40, borderRadius:12, background:`${s.color}15`, border:`1px solid ${s.color}28`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <s.icon size={17} style={{ color:s.color }}/>
            </div>
            <div>
              <p style={{ fontSize:22, fontWeight:800, color:C.t1, fontFamily:"'Outfit',sans-serif", lineHeight:1 }}>{s.value}</p>
              <p style={{ fontSize:11, fontWeight:600, color:s.color, marginTop:1 }}>{s.label}</p>
              <p style={{ fontSize:10, color:C.t3, marginTop:1 }}>{s.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Body: Discador + Histórico + Painel */}
      <div style={{ display:'grid', gridTemplateColumns:`260px 1fr${chamadaSel?' 280px':''}`, gap:18, alignItems:'start' }}>

        {/* Discador */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <DiscadorPanel active={activeCall} leadAtivo={leadDiscador} onHangup={(duracao) => {
            setActiveCall(false)
            if (duracao && duracao > 0) {
              const m = Math.floor(duracao/60).toString().padStart(2,'0')
              const s = (duracao%60).toString().padStart(2,'0')
              registrarChamada(leadDiscador?.telefone ?? '—', m+':'+s)
            }
          }}
          onCall={(n) => { if(n) { setActiveCall(true); setCallStartTime(Date.now()) } }}/>

          {/* Fila de chamadas */}
          <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:16, padding:16 }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
              <Users size={13} style={{ color:C.amber }}/>
              <p style={{ fontSize:12, fontWeight:700, color:C.t1 }}>Fila de Chamadas</p>
              <span style={{ fontSize:9, fontWeight:800, padding:'2px 6px', borderRadius:5, background:'rgba(255,181,71,0.15)', color:C.amber, border:'1px solid rgba(255,181,71,0.3)', marginLeft:'auto' }}>{FILA.length}</span>
            </div>
            {FILA.map(f => (
              <div key={f.id} style={{ display:'flex', alignItems:'center', gap:9, padding:'8px 10px', borderRadius:10, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)', marginBottom:6 }}>
                <div style={{ width:28, height:28, borderRadius:8, background:'rgba(0,255,136,0.1)', border:'1px solid rgba(0,255,136,0.2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:700, color:C.neon, flexShrink:0 }}>
                  {f.contato.split(' ').map(w=>w[0]).join('').slice(0,2)}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ fontSize:11.5, fontWeight:600, color:C.t1, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{f.contato}</p>
                  <p style={{ fontSize:10, color:C.t3 }}>Esperando {f.espera}</p>
                </div>
                <button style={{ width:24, height:24, borderRadius:7, background:'rgba(0,255,136,0.12)', border:'1px solid rgba(0,255,136,0.25)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:C.neon }}>
                  <PhoneCall size={10}/>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Histórico */}
        <div>
          <div style={{ display:'flex', gap:8, marginBottom:14, alignItems:'center', flexWrap:'wrap' }}>
            {[['todas','Todas'],['realizada','Realizadas'],['recebida','Recebidas'],['perdida',`Perdidas${perdidas>0?' ('+perdidas+')':''}` ]].map(([k,l]) => (
              <button key={k} onClick={() => setFilter(k)} style={{ padding:'7px 14px', borderRadius:10, border:filter===k?`1px solid ${k==='perdida'?'rgba(255,80,80,0.3)':'rgba(0,255,136,0.3)'}`: '1px solid rgba(255,255,255,0.07)', background:filter===k?k==='perdida'?'rgba(255,80,80,0.1)':'rgba(0,255,136,0.08)':'rgba(255,255,255,0.03)', color:filter===k?k==='perdida'?C.red:C.neon:C.t2, fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit', transition:'all .15s' }}>
                {l}
              </button>
            ))}
            <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:8, padding:'7px 12px', borderRadius:10, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)' }}>
              <Search size={12} style={{ color:C.t3 }}/>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar chamada..." style={{ background:'none', border:'none', outline:'none', fontSize:12, color:C.t1, fontFamily:'inherit', width:130, caretColor:C.neon }}/>
            </div>
          </div>

          <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
            {filtered.length===0 ? (
              <div style={{ padding:'40px 20px', textAlign:'center', color:C.t3, fontSize:13 }}>Nenhuma chamada encontrada</div>
            ) : filtered.map(c => (
              <HistoricoRow
                key={c.id}
                chamada={c}
                selecionada={chamadaSel?.id===c.id}
                onSelect={ch => setChamadaSel(prev => prev?.id===ch.id ? null : ch)}
                navigate={navigate}
              />
            ))}
          </div>
        </div>

        {/* Painel lateral do lead */}
        {chamadaSel && (
          <LeadPanel
            chamada={chamadaSel}
            navigate={navigate}
            onClose={() => setChamadaSel(null)}
          />
        )}
      </div>
    </div>
  )
}
