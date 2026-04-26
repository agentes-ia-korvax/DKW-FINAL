// ─────────────────────────────────────────────────────────────────
//  Configuracoes.jsx — DKW System v5.1
//  Seção "Canais e Integrações" completamente refatorada:
//    - Evolution → card de conexão por QR (não mais URL/apiKey)
//    - Meta Oficial → mantido como provider técnico
//    - OpenAI → mantido como provider de IA
//    - Infra técnica da Evolution → só acessível na sub-seção admin
// ─────────────────────────────────────────────────────────────────
import { useState } from 'react'
import {
  User, Bell, Shield, Palette, Globe, Zap, Save, Check,
  Plus, Wifi, WifiOff, RefreshCw, Trash2, Phone, X,
  Eye, EyeOff, Settings, ChevronDown, ChevronRight
} from 'lucide-react'
import { useChannel } from '../store/channelStore'
import QrCodeModal    from '../components/shared/QrCodeModal'

const C = {
  neon:'#00FF88', cyan:'#00d4ff', amber:'#ffb547', purple:'#b47aff',
  rose:'#ff6b9d', red:'#ff6060',
  bg:'rgba(12,17,32,0.9)', border:'rgba(255,255,255,0.07)',
  t1:'#e2e8f8', t2:'#7888a8', t3:'#3e4a60',
  wpp:'#25d366',
}

// ── Persistência de config geral ─────────────────────────────────
const LS_CFG = 'dkw_config_v5'
const DEFAULT_CFG = {
  perfil: { nome:'Administrador', email:'admin@dkw.com.br', empresa:'DKW Sistemas', cargo:'Gestor Comercial', timezone:'America/Sao_Paulo' },
  notificacoes: { novasMensagens:true, tarefasAtrasadas:true, novosDealsFechados:true, alertasIA:false, emailDigest:false, pushBrowser:true },
  aparencia: { densidade:'confortavel', animacoes:true },
  meta: { ativo:false, phoneNumberId:'', token:'' },
  openai: { ativo:false, apiKey:'' },
}
function loadCfg() { try { const r=localStorage.getItem(LS_CFG); return r?{...DEFAULT_CFG,...JSON.parse(r)}:DEFAULT_CFG } catch { return DEFAULT_CFG } }

// ── Componentes base ─────────────────────────────────────────────
function Toggle({ value, onChange, label, desc, color=C.neon }) {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 0', borderBottom:`1px solid ${C.border}` }}>
      <div>
        <div style={{ fontSize:13.5, fontWeight:600, color:C.t1 }}>{label}</div>
        {desc && <div style={{ fontSize:11.5, color:C.t3, marginTop:2 }}>{desc}</div>}
      </div>
      <div onClick={onChange} style={{ width:44, height:24, borderRadius:12, background:value?color:'rgba(255,255,255,0.1)', border:`1px solid ${value?`${color}40`:'rgba(255,255,255,0.1)'}`, position:'relative', cursor:'pointer', transition:'all .25s', boxShadow:value?`0 0 14px ${color}40`:'none', flexShrink:0 }}>
        <div style={{ position:'absolute', top:2, left:value?22:2, width:18, height:18, borderRadius:'50%', background:'#fff', transition:'left .2s', boxShadow:'0 1px 4px rgba(0,0,0,0.4)' }}/>
      </div>
    </div>
  )
}

function Field({ label, k, value, onChange, type='text', placeholder }) {
  return (
    <div>
      <label style={{ fontSize:11.5, fontWeight:600, color:C.t2, display:'block', marginBottom:5 }}>{label}</label>
      <input type={type} value={value} onChange={e=>onChange(k,e.target.value)} placeholder={placeholder}
        style={{ width:'100%', background:'rgba(255,255,255,0.04)', border:`1px solid ${C.border}`, borderRadius:10, padding:'9px 12px', fontSize:13, color:C.t1, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}
        onFocus={e=>e.target.style.borderColor=C.neon} onBlur={e=>e.target.style.borderColor=C.border}
      />
    </div>
  )
}

function SecretField({ label, value, onChange }) {
  const [show, setShow] = useState(false)
  return (
    <div>
      <label style={{ fontSize:11.5, fontWeight:600, color:C.t2, display:'block', marginBottom:5 }}>{label}</label>
      <div style={{ position:'relative' }}>
        <input type={show?'text':'password'} value={value} onChange={e=>onChange(e.target.value)} placeholder="••••••••••••"
          style={{ width:'100%', background:'rgba(255,255,255,0.04)', border:`1px solid ${C.border}`, borderRadius:10, padding:'9px 40px 9px 12px', fontSize:13, color:C.t1, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}
          onFocus={e=>e.target.style.borderColor=C.neon} onBlur={e=>e.target.style.borderColor=C.border}
        />
        <button onClick={()=>setShow(p=>!p)} style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:C.t3, display:'flex', padding:0 }}>
          {show ? <EyeOff size={14}/> : <Eye size={14}/>}
        </button>
      </div>
    </div>
  )
}

// ── Status badge de conexão ──────────────────────────────────────
function StatusBadge({ status }) {
  const cfgs = {
    connected:     { label:'Conectado',   color:C.neon,  dot:true, pulse:true  },
    connecting:    { label:'Conectando…', color:C.cyan,  dot:true, pulse:true  },
    awaiting_scan: { label:'Aguard. QR',  color:C.amber, dot:true, pulse:false },
    awaiting_qr:   { label:'Gerando QR',  color:C.amber, dot:true, pulse:false },
    creating:      { label:'Criando…',    color:C.cyan,  dot:true, pulse:false },
    disconnected:  { label:'Desconectado',color:C.t2,    dot:true, pulse:false },
    error:         { label:'Erro',        color:C.red,   dot:true, pulse:false },
  }
  const cfg = cfgs[status] ?? cfgs.disconnected
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:5, fontSize:10.5, fontWeight:700, padding:'3px 9px', borderRadius:999, background:`${cfg.color}12`, color:cfg.color, border:`1px solid ${cfg.color}28` }}>
      <span style={{ width:6, height:6, borderRadius:'50%', background:cfg.color, display:'inline-block', animation:cfg.pulse?'pulse-dot 1.5s ease-in-out infinite':'none' }}/>
      {cfg.label}
    </span>
  )
}

// ── Card de conexão WhatsApp (Evolution QR) ───────────────────────
function WhatsAppConnectionCard({ conn, onOpenQr, onDisconnect, onDelete, onReconnect }) {
  const isConnected = conn.status === 'connected'
  const isPending   = ['creating','awaiting_qr','qr_ready','awaiting_scan','connecting'].includes(conn.status)

  return (
    <div style={{ background:'rgba(8,12,22,0.9)', border:`1px solid ${isConnected?'rgba(37,211,102,0.2)':C.border}`, borderRadius:16, padding:18, transition:'all .18s' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, marginBottom: isConnected || isPending ? 14 : 0 }}>
        {/* Ícone + info */}
        <div style={{ display:'flex', alignItems:'center', gap:12, flex:1 }}>
          <div style={{ width:42, height:42, borderRadius:12, background: isConnected ? 'rgba(37,211,102,0.1)' : 'rgba(255,255,255,0.04)', border:`1px solid ${isConnected ? 'rgba(37,211,102,0.25)' : C.border}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>
            📱
          </div>
          <div>
            <div style={{ fontSize:13.5, fontWeight:700, color:C.t1, marginBottom:3 }}>{conn.displayName}</div>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <StatusBadge status={conn.status}/>
              {conn.phoneNumber && <span style={{ fontSize:11, color:C.t2, fontFamily:"'JetBrains Mono',monospace" }}>{conn.phoneNumber}</span>}
            </div>
          </div>
        </div>
        {/* Ações rápidas */}
        <div style={{ display:'flex', gap:5 }}>
          {isConnected && (
            <button onClick={() => onReconnect(conn)} title="Reconectar"
              style={{ width:30, height:30, borderRadius:9, background:'rgba(255,255,255,0.04)', border:`1px solid ${C.border}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:C.t2 }}>
              <RefreshCw size={13}/>
            </button>
          )}
          <button onClick={() => onDelete(conn.id)} title="Remover"
            style={{ width:30, height:30, borderRadius:9, background:'rgba(255,80,80,0.06)', border:'1px solid rgba(255,80,80,0.15)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:C.red }}>
            <Trash2 size={13}/>
          </button>
        </div>
      </div>

      {/* Detalhes se conectado */}
      {isConnected && (
        <div style={{ background:'rgba(37,211,102,0.04)', borderRadius:10, padding:'10px 12px', marginBottom:12, display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
          <div>
            <div style={{ fontSize:10, color:C.t3, marginBottom:2 }}>Instância</div>
            <div style={{ fontSize:12, fontWeight:600, color:C.t1, fontFamily:"'JetBrains Mono',monospace" }}>{conn.instanceName}</div>
          </div>
          <div>
            <div style={{ fontSize:10, color:C.t3, marginBottom:2 }}>Último sync</div>
            <div style={{ fontSize:12, color:C.t2 }}>
              {conn.lastSeenAt ? new Date(conn.lastSeenAt).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}) : '—'}
            </div>
          </div>
        </div>
      )}

      {/* Pendente */}
      {isPending && (
        <div style={{ background:'rgba(255,181,71,0.04)', borderRadius:10, padding:'10px 12px', marginBottom:12 }}>
          <div style={{ fontSize:12, color:C.amber }}>Configuração em andamento — clique em "Continuar" para ver o QR.</div>
        </div>
      )}

      {/* Botões de ação */}
      <div style={{ display:'flex', gap:8 }}>
        {isConnected ? (
          <button onClick={() => onDisconnect(conn.id)}
            style={{ flex:1, padding:'8px', borderRadius:10, border:'1px solid rgba(255,80,80,0.2)', background:'rgba(255,80,80,0.06)', color:C.red, fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit', display:'flex', alignItems:'center', justifyContent:'center', gap:5 }}>
            <WifiOff size={13}/> Desconectar
          </button>
        ) : (
          <button onClick={() => onOpenQr(conn)}
            style={{ flex:1, padding:'8px', borderRadius:10, border:`1px solid rgba(37,211,102,0.25)`, background:'rgba(37,211,102,0.08)', color:C.wpp, fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit', display:'flex', alignItems:'center', justifyContent:'center', gap:5 }}>
            <Wifi size={13}/> {isPending ? 'Continuar configuração' : 'Reconectar'}
          </button>
        )}
      </div>
    </div>
  )
}

// ── Seção Canais WhatsApp ────────────────────────────────────────
function CanalSection({ onOpenQr }) {
  const { connections, whatsAppConns, createConnection, disconnectConnection, deleteConnection, requestQrCode } = useChannel()
  const waConns = whatsAppConns()

  const handleNovaConexao = () => {
    const nome = prompt('Nome para este WhatsApp (ex: "Vendas", "Suporte"):')
    if (!nome?.trim()) return
    const conn = createConnection({ displayName: nome.trim() })
    // Abrir modal imediatamente
    setTimeout(() => onOpenQr(conn), 100)
  }

  const handleReconnect = (conn) => {
    requestQrCode(conn.id)
    onOpenQr({ ...conn, status:'awaiting_qr' })
  }

  return (
    <div>
      {/* Header da seção */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
        <div>
          <div style={{ fontSize:13, fontWeight:700, color:C.t1, marginBottom:2 }}>WhatsApp</div>
          <div style={{ fontSize:11.5, color:C.t3 }}>{waConns.filter(c=>c.status==='connected').length} de {waConns.length} número{waConns.length!==1?'s':''} conectado{waConns.length!==1?'s':''}</div>
        </div>
        <button onClick={handleNovaConexao}
          style={{ display:'flex', alignItems:'center', gap:6, padding:'8px 14px', borderRadius:11, border:'none', background:`linear-gradient(135deg,${C.wpp},#1da851)`, color:'#fff', fontSize:12.5, fontWeight:700, cursor:'pointer', fontFamily:'inherit', boxShadow:'0 3px 14px rgba(37,211,102,0.3)' }}>
          <Plus size={13}/> Conectar WhatsApp
        </button>
      </div>

      {/* Lista de conexões */}
      {waConns.length > 0 ? (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {waConns.map(conn => (
            <WhatsAppConnectionCard
              key={conn.id}
              conn={conn}
              onOpenQr={onOpenQr}
              onDisconnect={disconnectConnection}
              onDelete={deleteConnection}
              onReconnect={handleReconnect}
            />
          ))}
        </div>
      ) : (
        <div style={{ textAlign:'center', padding:'28px 20px', background:'rgba(255,255,255,0.02)', borderRadius:14, border:`1px dashed ${C.border}` }}>
          <div style={{ fontSize:24, marginBottom:8 }}>📱</div>
          <div style={{ fontSize:13, fontWeight:600, color:C.t2, marginBottom:4 }}>Nenhum WhatsApp conectado</div>
          <div style={{ fontSize:12, color:C.t3 }}>Clique em "+ Conectar WhatsApp" para começar</div>
        </div>
      )}
    </div>
  )
}

// ── Seção Meta Oficial ───────────────────────────────────────────
function MetaSection({ cfg, onChange }) {
  return (
    <div style={{ background:'rgba(24,119,242,0.04)', border:`1px solid ${cfg.ativo?'rgba(24,119,242,0.2)':C.border}`, borderRadius:14, padding:18 }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: cfg.ativo ? 14 : 0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ width:40, height:40, borderRadius:11, background:'rgba(24,119,242,0.1)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>💙</div>
          <div>
            <div style={{ fontSize:14, fontWeight:700, color:C.t1 }}>Meta Oficial</div>
            <div style={{ fontSize:11.5, color:C.t2 }}>WhatsApp Business API + Instagram</div>
          </div>
        </div>
        <div onClick={()=>onChange('ativo',!cfg.ativo)}
          style={{ width:44, height:24, borderRadius:12, background:cfg.ativo?'#1877f2':'rgba(255,255,255,0.1)', position:'relative', cursor:'pointer', transition:'all .25s', flexShrink:0 }}>
          <div style={{ position:'absolute', top:2, left:cfg.ativo?22:2, width:18, height:18, borderRadius:'50%', background:'#fff', transition:'left .2s' }}/>
        </div>
      </div>
      {cfg.ativo && (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <Field label="Phone Number ID" k="phoneNumberId" value={cfg.phoneNumberId} onChange={(_,v)=>onChange('phoneNumberId',v)} placeholder="Obtido no Meta for Developers"/>
          <SecretField label="Token de Acesso Permanente" value={cfg.token} onChange={v=>onChange('token',v)}/>
          <div style={{ background:'rgba(24,119,242,0.06)', borderRadius:10, padding:'10px 12px', fontSize:12, color:'rgba(100,150,255,0.8)', lineHeight:1.6 }}>
            💡 Configure seu Webhook para <strong style={{ color:C.t1 }}>https://api.dkw.com.br/webhook/meta</strong> no painel do Meta for Developers.
          </div>
        </div>
      )}
    </div>
  )
}

// ── Seção OpenAI ─────────────────────────────────────────────────
function OpenAISection({ cfg, onChange }) {
  return (
    <div style={{ background:'rgba(16,163,127,0.04)', border:`1px solid ${cfg.ativo?'rgba(16,163,127,0.2)':C.border}`, borderRadius:14, padding:18 }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:cfg.ativo?14:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ width:40, height:40, borderRadius:11, background:'rgba(16,163,127,0.1)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>🤖</div>
          <div>
            <div style={{ fontSize:14, fontWeight:700, color:C.t1 }}>OpenAI / IA</div>
            <div style={{ fontSize:11.5, color:C.t2 }}>Sugestões, qualificação e DS Voice TTS</div>
          </div>
        </div>
        <div onClick={()=>onChange('ativo',!cfg.ativo)}
          style={{ width:44, height:24, borderRadius:12, background:cfg.ativo?'#10a37f':'rgba(255,255,255,0.1)', position:'relative', cursor:'pointer', transition:'all .25s', flexShrink:0 }}>
          <div style={{ position:'absolute', top:2, left:cfg.ativo?22:2, width:18, height:18, borderRadius:'50%', background:'#fff', transition:'left .2s' }}/>
        </div>
      </div>
      {cfg.ativo && (
        <SecretField label="API Key" value={cfg.apiKey} onChange={v=>onChange('apiKey',v)}/>
      )}
    </div>
  )
}

// ── Sub-seção admin: config técnica Evolution ─────────────────────
function EvolutionInfraSection({ infra, onUpdate }) {
  const [open, setOpen] = useState(false)
  const evo = infra.evolution ?? {}
  return (
    <div style={{ background:'rgba(255,255,255,0.02)', border:`1px solid ${C.border}`, borderRadius:12, overflow:'hidden' }}>
      <button onClick={()=>setOpen(p=>!p)}
        style={{ width:'100%', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 16px', background:'transparent', border:'none', cursor:'pointer', fontFamily:'inherit' }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <Settings size={13} color={C.t3}/>
          <span style={{ fontSize:12, fontWeight:600, color:C.t3 }}>Configuração técnica da Evolution (admin)</span>
        </div>
        {open ? <ChevronDown size={13} color={C.t3}/> : <ChevronRight size={13} color={C.t3}/>}
      </button>
      {open && (
        <div style={{ padding:'0 16px 16px', display:'flex', flexDirection:'column', gap:12, borderTop:`1px solid ${C.border}` }}>
          <div style={{ background:'rgba(255,181,71,0.06)', borderRadius:9, padding:'8px 12px', fontSize:12, color:C.amber, marginTop:12 }}>
            ⚠️ Estas configurações são internas. O cliente final não precisa acessar esta área.
          </div>
          <Field label="URL do servidor Evolution" k="baseUrl" value={evo.baseUrl??''} onChange={(_,v)=>onUpdate({baseUrl:v})} placeholder="https://evolution.servidor.com"/>
          <SecretField label="API Key Master" value={evo.apiKey??''} onChange={v=>onUpdate({apiKey:v})}/>
          <Field label="Webhook URL (receber eventos)" k="webhookUrl" value={evo.webhookUrl??''} onChange={(_,v)=>onUpdate({webhookUrl:v})} placeholder="https://api.dkw.com.br/webhook/evolution"/>
        </div>
      )}
    </div>
  )
}

// ── Página Configurações ─────────────────────────────────────────
export default function Configuracoes() {
  const { infra, updateInfra, requestQrCode, refreshQrCode, markConnected, disconnectConnection, connections } = useChannel()

  const [config, setConfig] = useState(loadCfg)
  const [activeSection, setActiveSection] = useState('canais')
  const [saved, setSaved]   = useState(false)
  const [qrModal, setQrModal] = useState(null)   // connection object

  const save = () => {
    localStorage.setItem(LS_CFG, JSON.stringify(config))
    setSaved(true); setTimeout(()=>setSaved(false), 2000)
  }

  const setPerfil = (k,v) => setConfig(p=>({...p, perfil:{...p.perfil,[k]:v}}))
  const setNotif  = (k,v) => setConfig(p=>({...p, notificacoes:{...p.notificacoes,[k]:v}}))
  const setApar   = (k,v) => setConfig(p=>({...p, aparencia:{...p.aparencia,[k]:v}}))
  const setMeta   = (k,v) => setConfig(p=>({...p, meta:{...p.meta,[k]:v}}))
  const setOpenai = (k,v) => setConfig(p=>({...p, openai:{...p.openai,[k]:v}}))

  // Sincronizar modal quando connection muda de status
  const activeConn = qrModal ? connections.find(c => c.id === qrModal.id) : null

  const SECTIONS = [
    { id:'canais',       icon:<Phone size={15}/>,   label:'Canais WhatsApp',  color:C.wpp    },
    { id:'integracoes',  icon:<Zap size={15}/>,     label:'Integrações',      color:C.purple },
    { id:'perfil',       icon:<User size={15}/>,    label:'Perfil e Conta',   color:C.neon   },
    { id:'notificacoes', icon:<Bell size={15}/>,    label:'Notificações',     color:C.amber  },
    { id:'aparencia',    icon:<Palette size={15}/>, label:'Aparência',        color:C.rose   },
  ]

  return (
    <>
      <style>{`@keyframes pulse-dot { 0%,100%{opacity:1} 50%{opacity:.3} }`}</style>
      <div style={{ display:'flex', gap:20 }}>

        {/* Sidebar */}
        <div style={{ width:220, flexShrink:0 }}>
          <div style={{ fontSize:'9.5px', fontWeight:700, letterSpacing:'0.18em', textTransform:'uppercase', color:'rgba(0,255,136,0.5)', marginBottom:12 }}>Configurações</div>
          <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
            {SECTIONS.map(s => (
              <button key={s.id} onClick={()=>setActiveSection(s.id)}
                style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 14px', borderRadius:12, background:activeSection===s.id?`${s.color}10`:'transparent', border:activeSection===s.id?`1px solid ${s.color}25`:'1px solid transparent', cursor:'pointer', fontFamily:'inherit', textAlign:'left', transition:'all .15s' }}>
                <span style={{ color:activeSection===s.id?s.color:C.t3 }}>{s.icon}</span>
                <span style={{ fontSize:13, fontWeight:activeSection===s.id?600:400, color:activeSection===s.id?C.t1:C.t2 }}>{s.label}</span>
                {s.id === 'canais' && (
                  <span style={{ marginLeft:'auto', fontSize:10, fontWeight:700, padding:'1px 6px', borderRadius:5, background:connections.filter(c=>c.status==='connected').length>0?'rgba(0,255,136,0.1)':'rgba(255,255,255,0.05)', color:connections.filter(c=>c.status==='connected').length>0?C.neon:C.t3 }}>
                    {connections.filter(c=>c.status==='connected').length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Conteúdo */}
        <div style={{ flex:1 }}>
          <div style={{ background:C.bg, border:`1px solid ${C.border}`, borderRadius:18, padding:24, marginBottom:14 }}>

            {/* ── Canais WhatsApp ── */}
            {activeSection === 'canais' && (
              <div>
                <h3 style={{ fontFamily:"'Outfit',sans-serif", fontSize:16, fontWeight:800, color:C.t1, marginBottom:4 }}>Canais WhatsApp</h3>
                <p style={{ fontSize:12.5, color:C.t3, marginBottom:20 }}>Conecte números de WhatsApp via QR Code. Sem preencher URL ou API key.</p>
                <CanalSection onOpenQr={setQrModal}/>
              </div>
            )}

            {/* ── Integrações (Meta + OpenAI + Infra Evolution) ── */}
            {activeSection === 'integracoes' && (
              <div>
                <h3 style={{ fontFamily:"'Outfit',sans-serif", fontSize:16, fontWeight:800, color:C.t1, marginBottom:4 }}>Integrações</h3>
                <p style={{ fontSize:12.5, color:C.t3, marginBottom:20 }}>Configure providers de mensagem oficial e inteligência artificial.</p>
                <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                  <MetaSection  cfg={config.meta}   onChange={(k,v)=>setMeta(k,v)}/>
                  <OpenAISection cfg={config.openai} onChange={(k,v)=>setOpenai(k,v)}/>
                  <EvolutionInfraSection infra={infra} onUpdate={patch=>updateInfra('evolution',patch)}/>
                </div>
              </div>
            )}

            {/* ── Perfil ── */}
            {activeSection === 'perfil' && (
              <div>
                <h3 style={{ fontFamily:"'Outfit',sans-serif", fontSize:16, fontWeight:800, color:C.t1, marginBottom:18 }}>Perfil e Conta</h3>
                <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                    <Field label="Nome" k="nome" value={config.perfil.nome} onChange={setPerfil}/>
                    <Field label="Email" k="email" value={config.perfil.email} onChange={setPerfil} type="email"/>
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                    <Field label="Empresa" k="empresa" value={config.perfil.empresa} onChange={setPerfil}/>
                    <Field label="Cargo" k="cargo" value={config.perfil.cargo} onChange={setPerfil}/>
                  </div>
                </div>
              </div>
            )}

            {/* ── Notificações ── */}
            {activeSection === 'notificacoes' && (
              <div>
                <h3 style={{ fontFamily:"'Outfit',sans-serif", fontSize:16, fontWeight:800, color:C.t1, marginBottom:18 }}>Notificações</h3>
                <Toggle label="Novas mensagens"    desc="Push quando receber mensagem de um lead" value={config.notificacoes.novasMensagens}     onChange={()=>setNotif('novasMensagens',!config.notificacoes.novasMensagens)}/>
                <Toggle label="Tarefas atrasadas"  desc="Alerta quando atividade passar da data"  value={config.notificacoes.tarefasAtrasadas}   onChange={()=>setNotif('tarefasAtrasadas',!config.notificacoes.tarefasAtrasadas)} color={C.amber}/>
                <Toggle label="Negócios fechados"  desc="Notificação quando deal for fechado"     value={config.notificacoes.novosDealsFechados} onChange={()=>setNotif('novosDealsFechados',!config.notificacoes.novosDealsFechados)}/>
                <Toggle label="Alertas de IA"      desc="Quando a IA detectar lead quente/risco"  value={config.notificacoes.alertasIA}          onChange={()=>setNotif('alertasIA',!config.notificacoes.alertasIA)} color={C.purple}/>
                <Toggle label="Push no navegador"  desc="Notificações nativas do browser"         value={config.notificacoes.pushBrowser}        onChange={()=>setNotif('pushBrowser',!config.notificacoes.pushBrowser)}/>
              </div>
            )}

            {/* ── Aparência ── */}
            {activeSection === 'aparencia' && (
              <div>
                <h3 style={{ fontFamily:"'Outfit',sans-serif", fontSize:16, fontWeight:800, color:C.t1, marginBottom:18 }}>Aparência</h3>
                <Toggle label="Animações" desc="Transições e efeitos visuais do sistema" value={config.aparencia.animacoes} onChange={()=>setApar('animacoes',!config.aparencia.animacoes)}/>
                <div style={{ padding:'14px 0', borderBottom:`1px solid ${C.border}` }}>
                  <div style={{ fontSize:13.5, fontWeight:600, color:C.t1, marginBottom:8 }}>Densidade</div>
                  <div style={{ display:'flex', gap:8 }}>
                    {[['compacto','Compacto'],['confortavel','Confortável'],['espaçoso','Espaçoso']].map(([v,l])=>(
                      <button key={v} onClick={()=>setApar('densidade',v)}
                        style={{ padding:'7px 14px', borderRadius:9, fontSize:12, fontWeight:600, fontFamily:'inherit', background:config.aparencia.densidade===v?'rgba(0,255,136,0.1)':'rgba(255,255,255,0.03)', border:`1px solid ${config.aparencia.densidade===v?'rgba(0,255,136,0.25)':C.border}`, color:config.aparencia.densidade===v?C.neon:C.t2, cursor:'pointer' }}>
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Salvar (não aparece em Canais — persistência automática via channelStore) */}
          {activeSection !== 'canais' && (
            <button onClick={save}
              style={{ display:'flex', alignItems:'center', gap:8, padding:'11px 24px', borderRadius:14, border: saved?`1px solid rgba(0,255,136,0.3)`:'none', cursor:'pointer', background: saved?'rgba(0,255,136,0.08)':'linear-gradient(135deg,#00FF88,#00d4aa)', color: saved?C.neon:'#060912', fontSize:13, fontWeight:700, fontFamily:'inherit', boxShadow: saved?'none':'0 4px 20px rgba(0,255,136,0.3)', transition:'all .2s' }}>
              {saved ? <><Check size={15}/> Salvo!</> : <><Save size={15}/> Salvar</>}
            </button>
          )}
        </div>
      </div>

      {/* Modal QR Code */}
      {qrModal && activeConn && (
        <QrCodeModal
          connection={activeConn}
          onClose={() => setQrModal(null)}
          onRequestQr={requestQrCode}
          onRefreshQr={refreshQrCode}
          onMarkConnected={markConnected}
          onDisconnect={(id) => { disconnectConnection(id); setQrModal(null) }}
        />
      )}
      {/* Caso conexão tenha sido criada mas ainda não existe no store visível */}
      {qrModal && !activeConn && (
        <QrCodeModal
          connection={connections.find(c=>c.id===qrModal.id) ?? qrModal}
          onClose={() => setQrModal(null)}
          onRequestQr={requestQrCode}
          onRefreshQr={refreshQrCode}
          onMarkConnected={markConnected}
          onDisconnect={(id) => { disconnectConnection(id); setQrModal(null) }}
        />
      )}
    </>
  )
}
