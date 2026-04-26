import { useThemeColors } from '../store/themeStore'
// Conversas.jsx — DKW Platform v5
// Estado: no_channel | empty_inbox | has_conversations | demo
import { useState, useRef, useEffect, useCallback } from 'react'
import { Search, Send, Paperclip, Phone, Video, Info, Check, CheckCheck, Star, Mail, User, Zap, Bot, X, Plus, MoreVertical, Circle, ArrowUpRight, Calendar, ExternalLink, FileText, Mic, Play, Pause, Wifi, MessageSquare, Radio, Sparkles, ChevronRight, FlaskConical } from 'lucide-react'
import { useEntity, getLeadByConvId, PIPELINE_ETAPAS, formatCurrency, resolveProvider } from '../store/entityStore'
import { useNavigateTo, useNavCtx, useClearNavCtx } from '../store/navStore'
import { useChannel } from '../store/channelStore'

const CANAL_CFG = { whatsapp:{label:'WhatsApp',icon:'💬',color:'#00FF88'}, instagram:{label:'Instagram',icon:'📸',color:'#ff6b9d'}, email:{label:'E-mail',icon:'📧',color:'#00d4ff'} }

const DEMO_CONVERSAS = [
  { id:'c1', canal:'whatsapp', contato:'Maria Silva', empresa:'Fintech X', avatar:'MS', cor:'#00FF88', online:true, naoLidas:3, preview:'Podemos agendar uma call?', hora:'14:32', tags:['Lead Quente'],
    mensagens:[{id:1,de:'contato',texto:'Olá! Vim pelo Instagram.',hora:'14:10',status:'lido'},{id:2,de:'agente',texto:'Oi Maria! Como posso ajudar?',hora:'14:12',status:'lido'},{id:3,de:'contato',texto:'Podemos agendar uma call? Quinta ou sexta?',hora:'14:32',status:'entregue'}]},
  { id:'c2', canal:'email', contato:'Carlos Rocha', empresa:'Distribuidora Nacional', avatar:'CR', cor:'#00d4ff', online:false, naoLidas:1, preview:'Precisamos revisar o contrato...', hora:'13:48', tags:['Enterprise'],
    mensagens:[{id:1,de:'agente',texto:'Segue proposta revisada.',hora:'09:00',status:'lido'},{id:2,de:'contato',texto:'Precisamos revisar o item 4 do contrato.',hora:'13:48',status:'entregue'}]},
  { id:'c3', canal:'whatsapp', contato:'Roberto Alves', empresa:'Construtora Alfa', avatar:'RA', cor:'#ffb547', online:false, naoLidas:0, preview:'Aguardo o contrato. Obrigado!', hora:'11:02', tags:['Follow-up'],
    mensagens:[{id:1,de:'contato',texto:'Quero o plano Enterprise.',hora:'09:30',status:'lido'},{id:2,de:'agente',texto:'Vou preparar a proposta!',hora:'09:35',status:'lido'},{id:3,de:'contato',texto:'Aguardo o contrato. Obrigado!',hora:'11:02',status:'lido'}]},
]

const IA_SUGESTOES_FALLBACK = ['Perfeito! Quinta às 10h fica ótimo. Vou te enviar o link do Google Meet 😊','Posso encaixar na quinta às 10h! Te confirmo em seguida.','Excelente! Está agendado. Prefere Meet ou Zoom?']

function getOpenAIKey() { try { const cfg = JSON.parse(localStorage.getItem('dkw_config_v5')?? '{}'); return cfg?.openai?.apiKey?.trim() || null } catch { return null } }

async function fetchIASugestoes(msgs) {
  const key = getOpenAIKey(); if (!key) return null
  const ctx = msgs.slice(-6).map(m => ({ role: m.de==='agente'?'assistant':'user', content: m.texto||'[áudio]' }))
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', { method:'POST', headers:{'Content-Type':'application/json', Authorization:`Bearer ${key}`}, body: JSON.stringify({ model:'gpt-4o-mini', temperature:0.7, max_tokens:300, messages:[{ role:'system', content:'Gere 3 sugestões de resposta curtas em português. Retorne APENAS JSON: {"sugestoes":["texto1","texto2","texto3"]}' },...ctx] }) })
    if (!res.ok) return null
    const data = await res.json()
    const parsed = JSON.parse(data.choices?.[0]?.message?.content?.replace(/```json|```/g,'').trim()||'{}')
    return Array.isArray(parsed.sugestoes) ? parsed.sugestoes : null
  } catch { return null }
}

function genId() { return 'm'+Date.now()+Math.random().toString(36).slice(2,5) }
function horaAtual() { return new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}) }

function Avatar({ initials, cor, size=36, online=false, C }) {
  return (
    <div style={{position:'relative',flexShrink:0}}>
      <div style={{width:size,height:size,borderRadius:size*0.33,background:`${cor}20`,border:`1.5px solid ${cor}40`,color:cor,display:'flex',alignItems:'center',justifyContent:'center',fontSize:size*0.32,fontWeight:700}}>{initials}</div>
      {online && <div style={{position:'absolute',bottom:0,right:0,width:size*0.27,height:size*0.27,borderRadius:'50%',background:C.neon,border:`2px solid ${C.bg}`,boxShadow:`0 0 5px ${C.neon}`}}/>}
    </div>
  )
}

function CanalBadge({ canal, C }) {
  const cfg = CANAL_CFG[canal]; if (!cfg) return null
  return <span style={{fontSize:'9.5px',fontWeight:700,padding:'2px 7px',borderRadius:'999px',background:`${cfg.color}15`,color:cfg.color,border:`1px solid ${cfg.color}28`,display:'inline-flex',alignItems:'center',gap:3}}>{cfg.icon} {cfg.label}</span>
}

function StatusTick({ status, ag, C }) {
  if (!ag) return null
  if (status==='enviado')  return <Check size={12} style={{color:C.text3}}/>
  if (status==='entregue') return <CheckCheck size={12} style={{color:C.text3}}/>
  if (status==='lido')     return <CheckCheck size={12} style={{color:C.neon}}/>
  return <Check size={12} style={{color:C.text3}}/>
}

function Bolha({ msg, C }) {
  const ag = msg.de==='agente'
  if (msg.tipo==='audio_voz') {
    const [playing,setPlaying] = useState(false)
    const color = ag ? C.neon : C.cyan
    return (
      <div style={{display:'flex',justifyContent:ag?'flex-end':'flex-start',marginBottom:8}}>
        <div style={{maxWidth:'72%'}}>
          <div style={{padding:'10px 14px',borderRadius:ag?'16px 16px 4px 16px':'16px 16px 16px 4px',background:ag?`linear-gradient(135deg,${C.neon}1a,${C.cyan}14)`:C.card,border:ag?`1px solid ${C.neon}28`:`1px solid ${C.border}`,display:'flex',alignItems:'center',gap:10,minWidth:190}}>
            <button onClick={()=>{setPlaying(true);setTimeout(()=>setPlaying(false),4500)}} style={{width:34,height:34,borderRadius:'50%',background:`${color}20`,border:`1.5px solid ${color}40`,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',flexShrink:0}}>
              {playing?<Pause size={13} style={{color}}/>:<Play size={13} style={{color,marginLeft:1}}/>}
            </button>
            <div style={{flex:1}}>
              <div style={{display:'flex',alignItems:'center',gap:2,height:20}}>{Array.from({length:20}).map((_,i)=><div key={i} style={{width:2.5,borderRadius:2,background:playing?color:'rgba(128,128,128,0.2)',height:playing?(Math.sin(i*0.7)*6+8):3}}/>)}</div>
              <span style={{fontSize:'9.5px',color:C.text3}}>🎙️ Nota de voz · {msg.duracao??'0:00'}</span>
            </div>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:4,marginTop:3,justifyContent:ag?'flex-end':'flex-start'}}>
            <span style={{fontSize:'10.5px',color:C.text3}}>{msg.hora}</span>
            <StatusTick status={msg.status} ag={ag} C={C}/>
          </div>
        </div>
      </div>
    )
  }
  return (
    <div style={{display:'flex',justifyContent:ag?'flex-end':'flex-start',marginBottom:8}}>
      <div style={{maxWidth:'72%'}}>
        <div style={{padding:'10px 14px',borderRadius:ag?'16px 16px 4px 16px':'16px 16px 16px 4px',background:ag?`linear-gradient(135deg,${C.neon}1a,${C.cyan}14)`:C.card,border:ag?`1px solid ${C.neon}28`:`1px solid ${C.border}`}}>
          {msg.tipo==='arquivo'
            ? <div style={{display:'flex',alignItems:'center',gap:10}}><div style={{width:36,height:36,borderRadius:'10px',background:`${C.neon}15`,border:`1px solid ${C.neon}25`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'16px'}}>📄</div><div><div style={{fontSize:'12.5px',fontWeight:600,color:C.text1}}>{msg.nome??'Arquivo.pdf'}</div><div style={{fontSize:'11px',color:C.text2}}>{msg.tamanho??'—'}</div></div></div>
            : <span style={{fontSize:'13.5px',color:C.text1,lineHeight:1.55}}>{msg.texto}</span>
          }
        </div>
        <div style={{display:'flex',alignItems:'center',gap:4,marginTop:3,justifyContent:ag?'flex-end':'flex-start'}}>
          <span style={{fontSize:'10.5px',color:C.text3}}>{msg.hora}</span>
          <StatusTick status={msg.status} ag={ag} C={C}/>
        </div>
      </div>
    </div>
  )
}

function Typing({ C }) {
  return <div style={{display:'flex',alignItems:'center',gap:4,padding:'9px 13px',borderRadius:'14px 14px 14px 4px',background:C.card,border:`1px solid ${C.border}`,width:'fit-content'}}>{[0,0.2,0.4].map((d,i)=><div key={i} style={{width:5,height:5,borderRadius:'50%',background:C.text2,animation:`tb 1s ease-in-out ${d}s infinite`}}/>)}</div>
}

function ConvItem({ conv, ativa, onClick, C }) {
  const isUrgente = conv.tags?.includes('Urgente')
  return (
    <div onClick={onClick} style={{display:'flex',alignItems:'flex-start',gap:10,padding:'12px 14px',cursor:'pointer',background:ativa?`${C.neon}08`:'transparent',borderLeft:ativa?`3px solid ${C.neon}`:isUrgente?`3px solid ${C.red}`:'3px solid transparent',transition:'background .15s'}}
      onMouseEnter={e=>{if(!ativa)e.currentTarget.style.background=`${C.neon}04`}}
      onMouseLeave={e=>{if(!ativa)e.currentTarget.style.background='transparent'}}>
      <Avatar initials={conv.avatar} cor={conv.cor} size={40} online={conv.online} C={C}/>
      <div style={{flex:1,minWidth:0}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:3}}>
          <span style={{fontSize:'13px',fontWeight:conv.naoLidas>0?700:500,color:conv.naoLidas>0?C.text1:C.text2,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',maxWidth:110}}>{conv.contato}</span>
          <div style={{display:'flex',alignItems:'center',gap:4,flexShrink:0}}>
            {conv.naoLidas>0 && <span style={{width:17,height:17,borderRadius:'50%',background:C.neon,color:'#060912',fontSize:'9px',fontWeight:800,display:'flex',alignItems:'center',justifyContent:'center',boxShadow:`0 0 8px ${C.neon}60`}}>{conv.naoLidas}</span>}
            <span style={{fontSize:'10px',color:C.text3}}>{conv.hora}</span>
          </div>
        </div>
        <div style={{marginBottom:4}}><CanalBadge canal={conv.canal} C={C}/></div>
        <span style={{fontSize:'11.5px',color:conv.naoLidas>0?C.text2:C.text3,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',display:'block'}}>{conv.preview}</span>
      </div>
    </div>
  )
}

function TelaNoChannel({ onNavigate, onEnableDemo, C }) {
  return (
    <div style={{flex:1,display:'flex',height:'100%'}}>
      <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'40px 24px'}}>
        <div style={{width:72,height:72,borderRadius:'24px',background:`${C.neon}10`,border:`1.5px solid ${C.neon}28`,display:'flex',alignItems:'center',justifyContent:'center',marginBottom:24,boxShadow:`0 0 32px ${C.neon}12`}}><Radio size={32} style={{color:C.neon}}/></div>
        <h2 style={{fontFamily:"'Outfit',sans-serif",fontSize:'20px',fontWeight:700,color:C.text1,marginBottom:8,textAlign:'center'}}>Nenhum canal conectado</h2>
        <p style={{fontSize:'13.5px',color:C.text2,textAlign:'center',maxWidth:360,lineHeight:1.7,marginBottom:28}}>Conecte seu WhatsApp para começar a receber e enviar mensagens diretamente pela plataforma.</p>
        <button onClick={()=>onNavigate('configuracoes')} style={{display:'flex',alignItems:'center',gap:8,padding:'12px 24px',borderRadius:'14px',background:`linear-gradient(135deg,${C.neon},#00d4aa)`,color:'#060912',fontWeight:700,fontSize:'14px',border:'none',cursor:'pointer',fontFamily:'inherit',boxShadow:`0 6px 24px ${C.neon}35`}}>
          <MessageSquare size={16}/>Conectar WhatsApp<ChevronRight size={16}/>
        </button>
      </div>
      <div style={{width:280,flexShrink:0,borderLeft:`1px solid ${C.border}`,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:24,gap:12}}>
        <div style={{width:48,height:48,borderRadius:'16px',background:`${C.amber}10`,border:`1px solid ${C.amber}25`,display:'flex',alignItems:'center',justifyContent:'center'}}><FlaskConical size={22} style={{color:C.amber}}/></div>
        <p style={{fontSize:'13px',fontWeight:600,color:C.text1,textAlign:'center'}}>Explorar com demonstração</p>
        <p style={{fontSize:'11.5px',color:C.text2,textAlign:'center',lineHeight:1.6}}>Ative o modo demo para explorar a inbox com conversas de exemplo.</p>
        <button onClick={onEnableDemo} style={{padding:'8px 18px',borderRadius:'10px',background:`${C.amber}12`,border:`1px solid ${C.amber}28`,color:C.amber,fontSize:'12px',fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>Ativar modo demo</button>
      </div>
    </div>
  )
}

function TelaEmptyInbox({ connectedChannels, onEnableDemo, C }) {
  const ch = connectedChannels[0]
  return (
    <div style={{flex:1,display:'flex',height:'100%'}}>
      <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'40px 24px'}}>
        <div style={{width:64,height:64,borderRadius:'20px',background:`${C.neon}10`,border:`1.5px solid ${C.neon}25`,display:'flex',alignItems:'center',justifyContent:'center',marginBottom:20}}><MessageSquare size={28} style={{color:C.neon}}/></div>
        {ch && <div style={{display:'flex',alignItems:'center',gap:6,padding:'5px 12px',borderRadius:999,background:'#25d36612',border:'1px solid #25d36625',marginBottom:18}}><span style={{width:7,height:7,borderRadius:'50%',background:'#25d366',display:'inline-block',animation:'pulse-dot 2s ease-in-out infinite'}}/><span style={{fontSize:'11px',fontWeight:600,color:'#25d366'}}>{ch.displayName} · {ch.phoneNumber}</span></div>}
        <h2 style={{fontFamily:"'Outfit',sans-serif",fontSize:'19px',fontWeight:700,color:C.text1,marginBottom:8,textAlign:'center'}}>Inbox vazia</h2>
        <p style={{fontSize:'13px',color:C.text2,textAlign:'center',maxWidth:340,lineHeight:1.7}}>Canal conectado. As conversas aparecerão aqui assim que chegarem novas mensagens.</p>
      </div>
      <div style={{width:280,flexShrink:0,borderLeft:`1px solid ${C.border}`,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:24,gap:12}}>
        <div style={{width:48,height:48,borderRadius:'16px',background:`${C.amber}10`,border:`1px solid ${C.amber}25`,display:'flex',alignItems:'center',justifyContent:'center'}}><Sparkles size={22} style={{color:C.amber}}/></div>
        <p style={{fontSize:'13px',fontWeight:600,color:C.text1,textAlign:'center'}}>Testar a interface</p>
        <p style={{fontSize:'11.5px',color:C.text2,textAlign:'center',lineHeight:1.6}}>Explore a inbox com dados de demonstração enquanto aguarda as primeiras mensagens.</p>
        <button onClick={onEnableDemo} style={{padding:'8px 18px',borderRadius:'10px',background:`${C.amber}12`,border:`1px solid ${C.amber}28`,color:C.amber,fontSize:'12px',fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>Ativar modo demo</button>
      </div>
    </div>
  )
}

function InboxView({ C, navigate, isDemoMode, conversas, setConversas }) {
  const { addTimelineEvent, updateLead } = useEntity()
  const navCtx   = useNavCtx()
  const clearNav = useClearNavCtx()

  const [busca, setBusca]             = useState('')
  const [canalFiltro, setCanalFiltro] = useState('todos')
  const [convAtiva, setConvAtiva]     = useState(conversas[0]??null)
  const [texto, setTexto]             = useState('')
  const [mostrarIA, setMostrarIA]     = useState(false)
  const [sugestoesIA, setSugestoesIA] = useState(IA_SUGESTOES_FALLBACK)
  const [loadingIA, setLoadingIA]     = useState(false)
  const [digitando, setDigitando]     = useState({})
  const [painelInfo, setPainelInfo]   = useState(true)
  const [painelTab, setPainelTab]     = useState('info')
  const [gravandoVoz, setGravandoVoz] = useState(false)

  const chatRef  = useRef(null)
  const inputRef = useRef(null)
  const rtTimers = useRef([])

  const leadAtivo  = convAtiva ? getLeadByConvId(convAtiva.id) : null
  const etapa      = leadAtivo ? PIPELINE_ETAPAS[leadAtivo.pipelineEtapa] : null
  const msgsAtivas = convAtiva?.mensagens ?? []
  const totalNaoLidas = conversas.reduce((s,c)=>s+(c.naoLidas??0),0)

  useEffect(()=>{ if(chatRef.current) chatRef.current.scrollTop=chatRef.current.scrollHeight },[msgsAtivas,convAtiva?.id,digitando])

  // navCtx cross-module navigation
  useEffect(()=>{
    const {convId} = navCtx??{}
    if(convId){ const alvo=conversas.find(c=>c.id===convId); if(alvo){setConvAtiva(alvo);setPainelTab('info')} clearNav() }
  },[navCtx?.convId]) // eslint-disable-line

  // RT typing in demo mode
  useEffect(()=>{
    rtTimers.current.forEach(clearTimeout); rtTimers.current=[]
    if(!isDemoMode||!convAtiva?.id) return
    const events=[{delay:10000,tipo:'typing',duracao:2500},{delay:12500,de:'contato',texto:'Quinta às 10h seria perfeito! 😊'}]
    if(convAtiva.id!=='c1') return
    events.forEach(ev=>{
      const t=setTimeout(()=>{
        if(ev.tipo==='typing'){setDigitando(d=>({...d,[convAtiva.id]:true}));setTimeout(()=>setDigitando(d=>({...d,[convAtiva.id]:false})),ev.duracao)}
        else{ addMsgToConv(convAtiva.id,{id:genId(),de:'contato',texto:ev.texto,hora:horaAtual(),status:'entregue'}) }
      },ev.delay)
      rtTimers.current.push(t)
    })
    return ()=>rtTimers.current.forEach(clearTimeout)
  },[convAtiva?.id,isDemoMode]) // eslint-disable-line

  function addMsgToConv(convId, msg) {
    setConversas(prev=>prev.map(c=>c.id===convId?{...c,mensagens:[...(c.mensagens??[]),msg],preview:msg.texto?.slice(0,60),hora:msg.hora}:c))
    if(convAtiva?.id===convId) setConvAtiva(prev=>prev?{...prev,mensagens:[...(prev.mensagens??[]),msg]}:prev)
  }

  function updateMsgStatus(convId, msgId, status) {
    setConversas(prev=>prev.map(c=>c.id===convId?{...c,mensagens:(c.mensagens??[]).map(m=>m.id===msgId?{...m,status}:m)}:c))
    if(convAtiva?.id===convId) setConvAtiva(prev=>prev?{...prev,mensagens:(prev.mensagens??[]).map(m=>m.id===msgId?{...m,status}:m)}:prev)
  }

  function enviar(txt) {
    const t=txt.trim(); if(!t||!convAtiva) return
    const id=genId()
    const msg={id,de:'agente',texto:t,hora:horaAtual(),status:'enviado'}
    addMsgToConv(convAtiva.id,msg)
    const lead=getLeadByConvId(convAtiva.id)
    if(lead){ addTimelineEvent(lead.id,{type:'mensagem',icon:'💬',label:'Mensagem enviada',desc:t.slice(0,60),time:horaAtual(),date:'Hoje',color:'#00FF88'}) }
    setTexto(''); setMostrarIA(false)
    if(inputRef.current) inputRef.current.style.height='auto'
    setTimeout(()=>updateMsgStatus(convAtiva.id,id,'entregue'),800)
    setTimeout(()=>updateMsgStatus(convAtiva.id,id,'lido'),2200)
  }

  function enviarVoz() {
    if(!convAtiva) return
    setGravandoVoz(true)
    const idTxt=genId()
    addMsgToConv(convAtiva.id,{id:idTxt,de:'agente',texto:'Gravando áudio... 🎙️',hora:horaAtual(),status:'enviado'})
    setTimeout(()=>{
      setGravandoVoz(false)
      const id=genId(); const dur=`0:${Math.floor(Math.random()*40+8)}`
      addMsgToConv(convAtiva.id,{id,de:'agente',tipo:'audio_voz',duracao:dur,hora:horaAtual(),status:'enviado'})
      setTimeout(()=>updateMsgStatus(convAtiva.id,id,'entregue'),800)
      setTimeout(()=>updateMsgStatus(convAtiva.id,id,'lido'),2200)
    },2500+Math.random()*800)
  }

  function enviarArquivo() {
    if(!convAtiva) return
    const nomes=['Proposta_Comercial.pdf','Contrato_Servico.pdf','Apresentacao_DKW.pdf']
    const nome=nomes[Math.floor(Math.random()*nomes.length)]
    const id=genId()
    addMsgToConv(convAtiva.id,{id,de:'agente',tipo:'arquivo',nome,tamanho:(Math.floor(Math.random()*900+100))+' KB · PDF',hora:horaAtual(),status:'enviado'})
    setTimeout(()=>updateMsgStatus(convAtiva.id,id,'entregue'),800)
    setTimeout(()=>updateMsgStatus(convAtiva.id,id,'lido'),2200)
  }

  function handleKey(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();enviar(texto)}}

  const convsFiltradas=conversas.filter(c=>{
    if(canalFiltro!=='todos'&&c.canal!==canalFiltro) return false
    if(busca&&!c.contato.toLowerCase().includes(busca.toLowerCase())&&!c.empresa.toLowerCase().includes(busca.toLowerCase())) return false
    return true
  })

  const estaDigitando=digitando[convAtiva?.id]??false
  const sideBg=C.bg==='#f0f4fe'?'rgba(240,244,255,0.97)':'rgba(8,12,20,0.92)'
  const chatBg=C.bg==='#f0f4fe'?'rgba(244,247,255,0.99)':'rgba(9,13,22,0.96)'

  return (
    <div style={{display:'flex',width:'100%',height:'100%'}}>
      {/* LISTA */}
      <div style={{width:292,flexShrink:0,display:'flex',flexDirection:'column',borderRight:`1px solid ${C.border}`,background:sideBg}}>
        <div style={{padding:'14px 14px 0',borderBottom:`1px solid ${C.border}`}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:10}}>
            <div style={{display:'flex',alignItems:'center',gap:8}}>
              <span style={{fontFamily:"'Outfit',sans-serif",fontSize:'15px',fontWeight:700,color:C.text1}}>Conversas</span>
              {totalNaoLidas>0 && <span style={{padding:'2px 7px',borderRadius:'999px',fontSize:'10px',fontWeight:700,background:`${C.neon}18`,color:C.neon,border:`1px solid ${C.neon}30`}}>{totalNaoLidas} novas</span>}
            </div>
            <div style={{display:'flex',alignItems:'center',gap:5}}>
              <div style={{display:'flex',alignItems:'center',gap:4,padding:'3px 8px',borderRadius:999,background:`${C.neon}10`,border:`1px solid ${C.neon}20`}}>
                <Wifi size={10} style={{color:C.neon}}/><span style={{fontSize:'9px',fontWeight:700,color:C.neon}}>ao vivo</span>
              </div>
              <button style={{width:28,height:28,borderRadius:'8px',border:`1px solid ${C.border}`,background:'transparent',color:C.text2,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer'}}><Plus size={14}/></button>
            </div>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:7,padding:'7px 10px',borderRadius:'10px',background:`${C.neon}04`,border:`1px solid ${C.border}`,marginBottom:10}}>
            <Search size={13} style={{color:C.text3,flexShrink:0}}/>
            <input value={busca} onChange={e=>setBusca(e.target.value)} placeholder="Buscar conversa..." style={{flex:1,fontSize:'12.5px',color:C.text1,background:'transparent',border:'none',outline:'none',fontFamily:'inherit'}}/>
          </div>
          <div style={{display:'flex',overflowX:'auto',gap:0,marginBottom:8}}>
            {[['todos','Todos'],['whatsapp','💬 WA'],['instagram','📸 IG'],['email','📧 Email']].map(([k,l])=>(
              <button key={k} onClick={()=>setCanalFiltro(k)} style={{padding:'5px 10px',fontSize:'10.5px',fontWeight:600,fontFamily:'inherit',background:canalFiltro===k?`${C.neon}10`:'transparent',border:`1px solid ${canalFiltro===k?`${C.neon}25`:C.border}`,borderRadius:7,cursor:'pointer',color:canalFiltro===k?C.neon:C.text3,marginRight:4,whiteSpace:'nowrap'}}>{l}</button>
            ))}
          </div>
        </div>
        <div className="scrolly" style={{flex:1}}>
          {convsFiltradas.length===0
            ? <div style={{padding:'32px 16px',textAlign:'center',color:C.text3,fontSize:'12.5px'}}>Nenhuma conversa</div>
            : convsFiltradas.map(conv=><ConvItem key={conv.id} conv={conv} ativa={conv.id===convAtiva?.id} onClick={()=>{setConvAtiva(conv);setPainelTab('info')}} C={C}/>)
          }
        </div>
      </div>

      {/* CHAT */}
      <div style={{flex:1,display:'flex',flexDirection:'column',minWidth:0,background:chatBg}}>
        {convAtiva ? (
          <>
            <div style={{padding:'12px 18px',borderBottom:`1px solid ${C.border}`,display:'flex',alignItems:'center',gap:12,flexShrink:0}}>
              <Avatar initials={convAtiva.avatar} cor={convAtiva.cor??C.neon} size={38} online={convAtiva.online} C={C}/>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:2}}>
                  <span style={{fontSize:'14px',fontWeight:700,color:C.text1}}>{convAtiva.contato}</span>
                  <CanalBadge canal={convAtiva.canal??'whatsapp'} C={C}/>
                </div>
                <span style={{fontSize:'11.5px'}}>
                  {convAtiva.online?<span style={{color:C.neon}}>● Online agora</span>:<span style={{color:C.text3}}>Visto recentemente</span>}
                  <span style={{color:C.text2}}> · {convAtiva.empresa}</span>
                </span>
              </div>
              <div style={{display:'flex',gap:6}}>
                {[
                  [<Phone size={15}/>, 'Ligar', ()=>navigate('ligacoes',{leadId:leadAtivo?.id})],
                  [<Calendar size={15}/>, 'Atividade', ()=>navigate('central_atividades',{leadId:leadAtivo?.id})],
                  [<Video size={15}/>, 'Vídeo', ()=>{}],
                  [<Star size={15}/>, 'Fixar', ()=>{}],
                  [<Info size={15} style={{color:painelInfo?C.neon:'inherit'}}/>, 'Painel', ()=>setPainelInfo(p=>!p)],
                ].map(([icon,title,onClick],i)=>(
                  <button key={i} title={title} onClick={onClick} style={{width:32,height:32,borderRadius:'9px',border:`1px solid ${C.border}`,background:'transparent',color:C.text2,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer'}}>{icon}</button>
                ))}
              </div>
            </div>

            <div ref={chatRef} className="scrolly" style={{flex:1,padding:'20px 20px 8px'}}>
              <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:16}}>
                <div style={{flex:1,height:1,background:C.border}}/><span style={{fontSize:'11px',color:C.text3,padding:'3px 10px',borderRadius:'999px',border:`1px solid ${C.border}`}}>Hoje</span><div style={{flex:1,height:1,background:C.border}}/>
              </div>
              {msgsAtivas.map(msg=><Bolha key={msg.id} msg={msg} C={C}/>)}
              {estaDigitando && <div style={{display:'flex',alignItems:'flex-end',gap:8,marginBottom:8}}><Avatar initials={convAtiva.avatar} cor={convAtiva.cor??C.neon} size={26} C={C}/><Typing C={C}/></div>}
              {gravandoVoz && <div style={{display:'flex',justifyContent:'flex-end',marginBottom:8}}><div style={{display:'flex',alignItems:'center',gap:8,padding:'8px 14px',borderRadius:'14px 14px 4px 14px',background:`${C.neon}0d`,border:`1px solid ${C.neon}20`}}><div style={{width:8,height:8,borderRadius:'50%',background:C.red,animation:'tb 0.8s ease-in-out infinite'}}/><span style={{fontSize:'12px',color:C.text2}}>Gravando áudio...</span><Mic size={13} style={{color:C.red}}/></div></div>}
            </div>

            {mostrarIA && (
              <div style={{padding:'10px 16px',borderTop:`1px solid ${C.border}`,background:`${C.neon}05`}}>
                <div style={{display:'flex',alignItems:'center',gap:6,marginBottom:8}}>
                  <Bot size={13} style={{color:C.neon}}/><span style={{fontSize:'10.5px',fontWeight:700,color:C.neon,letterSpacing:'0.05em'}}>SUGESTÕES DA IA</span>
                  {loadingIA && <span style={{fontSize:'9.5px',color:C.text3}}>gerando...</span>}
                  {!getOpenAIKey() && <span style={{fontSize:'9px',color:C.text3,opacity:0.7}}>configure OpenAI em Configurações</span>}
                  <button onClick={()=>setMostrarIA(false)} style={{marginLeft:'auto',background:'none',border:'none',cursor:'pointer',color:C.text3,display:'flex',padding:2}}><X size={12}/></button>
                </div>
                <div style={{display:'flex',flexDirection:'column',gap:6}}>
                  {sugestoesIA.map((s,i)=><button key={i} onClick={()=>{setTexto(s);setMostrarIA(false);inputRef.current?.focus()}} style={{textAlign:'left',padding:'8px 12px',borderRadius:'10px',cursor:'pointer',background:`${C.neon}08`,border:`1px solid ${C.neon}18`,color:C.text1,fontSize:'12.5px',fontFamily:'inherit',lineHeight:1.4}}>{s}</button>)}
                </div>
              </div>
            )}

            <div style={{padding:'12px 16px 14px',borderTop:`1px solid ${C.border}`,flexShrink:0}}>
              <div style={{display:'flex',alignItems:'flex-end',gap:10,padding:'10px 14px',borderRadius:'16px',background:C.card,border:`1px solid ${texto?`${C.neon}28`:C.border}`,transition:'border-color .15s'}}>
                <textarea ref={inputRef} value={texto} onChange={e=>{setTexto(e.target.value);e.target.style.height='auto';e.target.style.height=Math.min(e.target.scrollHeight,120)+'px'}} onKeyDown={handleKey} placeholder={`Mensagem para ${convAtiva.contato}...`} rows={1}
                  style={{resize:'none',background:'transparent',border:'none',outline:'none',width:'100%',color:C.text1,fontSize:'13.5px',fontFamily:'inherit',lineHeight:1.5,caretColor:C.neon,maxHeight:'120px'}}/>
                <div style={{display:'flex',alignItems:'center',gap:6,flexShrink:0}}>
                  {convAtiva.canal==='whatsapp' && <button title="Nota de voz" onClick={enviarVoz} style={{width:32,height:32,borderRadius:'10px',border:`1px solid ${C.purple}30`,background:`${C.purple}10`,color:C.purple,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer'}}><Mic size={14}/></button>}
                  <button title="Sugestões IA" onClick={async()=>{ const next=!mostrarIA; setMostrarIA(next); if(next&&msgsAtivas.length>0){setLoadingIA(true);const r=await fetchIASugestoes(msgsAtivas);if(r)setSugestoesIA(r);else setSugestoesIA(IA_SUGESTOES_FALLBACK);setLoadingIA(false)} }}
                    style={{width:32,height:32,borderRadius:'10px',border:mostrarIA?`1px solid ${C.neon}40`:`1px solid ${C.border}`,background:mostrarIA?`${C.neon}12`:'transparent',color:mostrarIA?C.neon:C.text2,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer'}}><Zap size={14}/></button>
                  <button title="Anexar" onClick={enviarArquivo} style={{width:32,height:32,borderRadius:'10px',border:`1px solid ${C.border}`,background:'transparent',color:C.text2,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer'}}><Paperclip size={14}/></button>
                  <button onClick={()=>enviar(texto)} disabled={!texto.trim()} style={{width:34,height:34,borderRadius:'10px',border:'none',cursor:texto.trim()?'pointer':'default',background:texto.trim()?`linear-gradient(135deg,${C.neon},#00d4aa)`:`${C.border}`,color:texto.trim()?'#060912':C.text3,display:'flex',alignItems:'center',justifyContent:'center',transition:'all .18s',boxShadow:texto.trim()?`0 4px 16px ${C.neon}35`:'none'}}><Send size={14}/></button>
                </div>
              </div>
              <div style={{display:'flex',justifyContent:'space-between',marginTop:6,paddingLeft:2}}>
                <span style={{fontSize:'10.5px',color:C.text3}}>Enter para enviar · Shift+Enter nova linha</span>
                {texto.length>0 && <span style={{fontSize:'10.5px',color:C.text3}}>{texto.length} chars</span>}
              </div>
            </div>
          </>
        ) : (
          <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',color:C.text3,fontSize:13}}>Selecione uma conversa</div>
        )}
      </div>

      {/* PAINEL DO LEAD */}
      {painelInfo && convAtiva && (
        <div style={{width:260,flexShrink:0,borderLeft:`1px solid ${C.border}`,background:sideBg,display:'flex',flexDirection:'column'}}>
          <div style={{padding:'20px 16px 14px',borderBottom:`1px solid ${C.border}`,textAlign:'center'}}>
            <div style={{display:'flex',justifyContent:'center',marginBottom:10}}><Avatar initials={convAtiva.avatar} cor={convAtiva.cor} size={50} online={convAtiva.online} C={C}/></div>
            <div style={{fontFamily:"'Outfit',sans-serif",fontSize:'15px',fontWeight:700,color:C.text1,marginBottom:2}}>{convAtiva.contato}</div>
            <div style={{fontSize:'11.5px',color:C.text2,marginBottom:8}}>{leadAtivo?.cargo??'—'} · {convAtiva.empresa}</div>
            <CanalBadge canal={convAtiva.canal} C={C}/>
          </div>
          <div className="scrolly" style={{flex:1,padding:'14px 16px'}}>
            <div style={{marginBottom:12}}>
              <div style={{fontSize:'9.5px',fontWeight:700,letterSpacing:'0.12em',textTransform:'uppercase',color:`${C.neon}60`,marginBottom:8}}>Ações Rápidas</div>
              <div style={{display:'flex',gap:6,marginBottom:6}}>
                {[[<Phone size={12}/>,'Ligar',C.neon,()=>navigate('ligacoes',{leadId:leadAtivo?.id})],[<ArrowUpRight size={12}/>,'CRM',C.cyan,()=>navigate('negocios',{dealId:leadAtivo?.dealId})]].map(([icon,label,color,onClick],i)=>(
                  <button key={i} onClick={onClick} style={{display:'flex',alignItems:'center',gap:5,padding:'7px 10px',borderRadius:'10px',background:`${color}10`,border:`1px solid ${color}25`,color,fontSize:'11px',fontWeight:600,cursor:'pointer',fontFamily:'inherit',flex:1}}>{icon}{label}</button>
                ))}
              </div>
              <div style={{display:'flex',gap:6}}>
                {[[<Calendar size={12}/>,'Atividade',C.amber,()=>navigate('central_atividades',{leadId:leadAtivo?.id})],[<FileText size={12}/>,'Contato',C.purple,()=>navigate('contatos',{leadId:leadAtivo?.id})]].map(([icon,label,color,onClick],i)=>(
                  <button key={i} onClick={onClick} style={{display:'flex',alignItems:'center',gap:5,padding:'7px 10px',borderRadius:'10px',background:`${color}10`,border:`1px solid ${color}25`,color,fontSize:'11px',fontWeight:600,cursor:'pointer',fontFamily:'inherit',flex:1}}>{icon}{label}</button>
                ))}
              </div>
            </div>
            {leadAtivo && (
              <div style={{padding:'12px',borderRadius:'12px',background:`${C.neon}06`,border:`1px solid ${C.neon}15`}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:6}}>
                  <span style={{fontSize:'11px',fontWeight:600,color:C.text1}}>Negócio Ativo</span>
                  <button onClick={()=>navigate('negocios',{dealId:leadAtivo.dealId})} style={{fontSize:'9.5px',fontWeight:700,color:C.cyan,background:'none',border:'none',cursor:'pointer',padding:0}}>Abrir →</button>
                </div>
                <div style={{fontSize:'11.5px',color:C.text2,lineHeight:1.7}}>
                  Etapa: <span style={{color:etapa?.color??C.neon,fontWeight:600}}>{etapa?.label??'—'}</span><br/>
                  Valor: <span style={{color:C.neon,fontWeight:700}}>{formatCurrency(leadAtivo.dealValue)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Componente principal ─────────────────────────────────────────
export default function Conversas() {
  const C = useThemeColors()
  const navigate = useNavigateTo()
  const { connectedChannels } = useChannel()

  const [isDemoMode, setIsDemoMode] = useState(()=>{ try{return localStorage.getItem('dkw_demo_mode_v5')==='true'}catch{return false} })
  const [conversas, setConversas]   = useState(()=>isDemoMode ? DEMO_CONVERSAS.map(c=>({...c,mensagens:[...c.mensagens]})) : [])

  function enableDemo()  { setIsDemoMode(true);  setConversas(DEMO_CONVERSAS.map(c=>({...c,mensagens:[...c.mensagens]}))); try{localStorage.setItem('dkw_demo_mode_v5','true')}catch{} }
  function disableDemo() { setIsDemoMode(false); setConversas([]); try{localStorage.setItem('dkw_demo_mode_v5','false')}catch{} }

  const hasChannel = connectedChannels.length > 0
  const inboxState = isDemoMode ? 'demo' : !hasChannel ? 'no_channel' : conversas.length===0 ? 'empty_inbox' : 'has_conversations'

  return (
    <div style={{display:'flex',flexDirection:'column',height:'calc(100vh - 122px)',borderRadius:'20px',overflow:'hidden',border:`1px solid ${C.border}`,background:C.bg}}>
      <style>{`@keyframes tb{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-6px)}}@keyframes pulse-dot{0%,100%{opacity:1}50%{opacity:.3}}.scrolly{overflow-y:auto;scrollbar-width:thin;scrollbar-color:rgba(128,128,128,0.15) transparent}.scrolly::-webkit-scrollbar{width:3px}.scrolly::-webkit-scrollbar-thumb{background:rgba(128,128,128,0.15);border-radius:4px}`}</style>

      {isDemoMode && (
        <div style={{padding:'8px 14px',background:`${C.amber}0d`,borderBottom:`1px solid ${C.amber}28`,display:'flex',alignItems:'center',gap:8,flexShrink:0}}>
          <FlaskConical size={13} style={{color:C.amber,flexShrink:0}}/>
          <span style={{fontSize:'11px',fontWeight:600,color:C.amber,flex:1}}>MODO DEMONSTRAÇÃO — dados fictícios para exploração da interface</span>
          <button onClick={disableDemo} style={{fontSize:'10.5px',fontWeight:600,color:C.amber,background:`${C.amber}18`,border:`1px solid ${C.amber}30`,borderRadius:6,padding:'2px 8px',cursor:'pointer',fontFamily:'inherit',flexShrink:0}}>Sair do modo demo</button>
        </div>
      )}

      {inboxState==='no_channel'    && <TelaNoChannel onNavigate={p=>navigate(p,{})} onEnableDemo={enableDemo} C={C}/>}
      {inboxState==='empty_inbox'   && <TelaEmptyInbox connectedChannels={connectedChannels} onEnableDemo={enableDemo} C={C}/>}
      {(inboxState==='has_conversations'||inboxState==='demo') && (
        <div style={{flex:1,overflow:'hidden'}}>
          <InboxView C={C} navigate={navigate} isDemoMode={isDemoMode} conversas={conversas} setConversas={setConversas}/>
        </div>
      )}
    </div>
  )
}
