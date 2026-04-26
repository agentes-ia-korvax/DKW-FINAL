// ─────────────────────────────────────────────────────────────────
//  QrCodeModal.jsx — DKW System v5
//  Modal completo de conexão WhatsApp via QR Code.
//  Gerencia todos os estados do fluxo operacional:
//    creating → awaiting_qr → qr_ready → awaiting_scan
//    → connecting → connected | error | expired
// ─────────────────────────────────────────────────────────────────
import { useState, useEffect, useRef } from 'react'
import { X, RefreshCw, Check, Wifi, WifiOff, AlertTriangle, Smartphone, Loader } from 'lucide-react'

const C = {
  neon:'#00FF88', cyan:'#00d4ff', amber:'#ffb547', purple:'#b47aff',
  red:'#ff6060', bg:'rgba(10,14,26,0.99)', border:'rgba(255,255,255,0.07)',
  t1:'#e2e8f8', t2:'#7888a8', t3:'#3e4a60',
}

// Rótulos de cada estado para exibição
const STATUS_INFO = {
  creating:      { label:'Criando instância…',      color:C.cyan,   spin:true  },
  awaiting_qr:   { label:'Buscando QR Code…',        color:C.amber,  spin:true  },
  qr_ready:      { label:'QR Code gerado',           color:C.neon,   spin:false },
  awaiting_scan: { label:'Aguardando leitura…',       color:C.neon,   spin:false },
  connecting:    { label:'Conectando…',              color:C.cyan,   spin:true  },
  connected:     { label:'Conectado com sucesso!',   color:C.neon,   spin:false },
  error:         { label:'Erro na conexão',          color:C.red,    spin:false },
  expired:       { label:'QR expirado',              color:C.amber,  spin:false },
  disconnected:  { label:'Desconectado',             color:C.t2,     spin:false },
}

// ── Spinner animado ────────────────────────────────────────────
function Spinner({ color = C.cyan, size = 20 }) {
  return (
    <div style={{ width:size, height:size, borderRadius:'50%', border:`2px solid ${color}20`, borderTop:`2px solid ${color}`, animation:'qr-spin .7s linear infinite' }}/>
  )
}

// ── Passos do fluxo ────────────────────────────────────────────
const STEPS = [
  { id:'creating',      label:'Instância'   },
  { id:'awaiting_scan', label:'QR Code'     },
  { id:'connecting',    label:'Verificando' },
  { id:'connected',     label:'Conectado'   },
]

function stepIndex(status) {
  if (status === 'creating' || status === 'awaiting_qr' || status === 'qr_ready') return 0
  if (status === 'awaiting_scan') return 1
  if (status === 'connecting')    return 2
  if (status === 'connected')     return 3
  return 0
}

export default function QrCodeModal({ connection, onClose, onRequestQr, onRefreshQr, onMarkConnected, onDisconnect }) {
  const [qrExpiry, setQrExpiry] = useState(null)   // timestamp de expiração do QR
  const [timeLeft, setTimeLeft] = useState(null)    // segundos restantes
  const timerRef   = useRef(null)
  const countRef   = useRef(null)

  const status    = connection?.status ?? 'creating'
  const info      = STATUS_INFO[status] ?? STATUS_INFO.creating
  const curStep   = stepIndex(status)

  // Iniciar fluxo QR quando modal abre
  useEffect(() => {
    if (connection && (status === 'creating')) {
      onRequestQr(connection.id)
    }
  }, []) // eslint-disable-line

  // Temporizador de expiração do QR (45s)
  useEffect(() => {
    clearInterval(countRef.current)
    clearTimeout(timerRef.current)
    if (status === 'awaiting_scan' || status === 'qr_ready') {
      const exp = Date.now() + 45000
      setQrExpiry(exp)
      setTimeLeft(45)
      countRef.current = setInterval(() => {
        const left = Math.max(0, Math.round((exp - Date.now()) / 1000))
        setTimeLeft(left)
        if (left <= 0) {
          clearInterval(countRef.current)
          // Simular expiração
        }
      }, 1000)
    } else {
      setQrExpiry(null)
      setTimeLeft(null)
    }
    return () => { clearInterval(countRef.current); clearTimeout(timerRef.current) }
  }, [status])

  if (!connection) return null

  return (
    <>
      <style>{`
        @keyframes qr-spin { to { transform: rotate(360deg); } }
        @keyframes qr-pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
        @keyframes qr-fade { from{opacity:0;transform:scale(.96)} to{opacity:1;transform:scale(1)} }
        @keyframes qr-success { 0%{transform:scale(.8);opacity:0} 60%{transform:scale(1.08)} 100%{transform:scale(1);opacity:1} }
        .qr-modal { animation: qr-fade .2s ease-out; }
      `}</style>
      <div onClick={onClose} style={{ position:'fixed', inset:0, zIndex:300, background:'rgba(4,7,15,0.82)', backdropFilter:'blur(12px)' }}/>
      <div className="qr-modal" style={{ position:'fixed', top:'50%', left:'50%', transform:'translate(-50%,-50%)', zIndex:301, width:420, background:C.bg, border:`1px solid ${C.border}`, borderRadius:24, padding:'28px 28px 24px', boxShadow:'0 24px 64px rgba(0,0,0,0.6)' }}>

        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:22 }}>
          <div>
            <div style={{ fontSize:'9px', fontWeight:700, letterSpacing:'0.18em', textTransform:'uppercase', color:'rgba(37,211,102,0.5)', marginBottom:3 }}>WhatsApp</div>
            <h3 style={{ fontFamily:"'Outfit',sans-serif", fontSize:17, fontWeight:800, color:C.t1 }}>
              {status === 'connected' ? 'Canal Conectado' : 'Conectar WhatsApp'}
            </h3>
          </div>
          <button onClick={onClose} style={{ width:32, height:32, borderRadius:10, border:`1px solid ${C.border}`, background:'transparent', color:C.t3, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', transition:'all .15s' }}>
            <X size={15}/>
          </button>
        </div>

        {/* Progress steps */}
        <div style={{ display:'flex', alignItems:'center', gap:0, marginBottom:24 }}>
          {STEPS.map((step, i) => {
            const done    = i < curStep || status === 'connected'
            const active  = i === curStep && status !== 'connected'
            const color   = done || status === 'connected' ? C.neon : active ? C.cyan : C.t3
            return (
              <div key={step.id} style={{ display:'flex', alignItems:'center', flex: i < STEPS.length-1 ? 1 : 0 }}>
                <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
                  <div style={{ width:24, height:24, borderRadius:'50%', background: (done||status==='connected') ? C.neon : active ? 'rgba(0,212,255,0.15)' : 'rgba(255,255,255,0.05)', border:`1.5px solid ${color}`, display:'flex', alignItems:'center', justifyContent:'center', transition:'all .3s' }}>
                    {(done || status === 'connected') ? <Check size={12} color="#060912"/> : active && info.spin ? <Spinner color={color} size={12}/> : <span style={{ fontSize:10, fontWeight:700, color }}>{i+1}</span>}
                  </div>
                  <span style={{ fontSize:9.5, fontWeight:600, color, whiteSpace:'nowrap' }}>{step.label}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div style={{ flex:1, height:1.5, background: done ? C.neon : 'rgba(255,255,255,0.07)', margin:'0 6px', marginBottom:14, transition:'background .3s' }}/>
                )}
              </div>
            )
          })}
        </div>

        {/* Status badge */}
        <div style={{ display:'flex', alignItems:'center', gap:8, justifyContent:'center', marginBottom:20 }}>
          {info.spin && <Spinner color={info.color} size={14}/>}
          {!info.spin && status === 'connected' && <Check size={14} color={C.neon}/>}
          {!info.spin && status === 'error' && <AlertTriangle size={14} color={C.red}/>}
          <span style={{ fontSize:12.5, fontWeight:600, color:info.color }}>{info.label}</span>
        </div>

        {/* Área principal — muda conforme status */}
        <div style={{ borderRadius:16, overflow:'hidden', border:`1px solid ${C.border}`, marginBottom:20 }}>

          {/* Criando / Buscando QR */}
          {(status === 'creating' || status === 'awaiting_qr') && (
            <div style={{ height:280, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:16, background:'rgba(0,0,0,0.3)' }}>
              <Spinner color={C.cyan} size={36}/>
              <p style={{ fontSize:13, color:C.t2 }}>
                {status === 'creating' ? 'Configurando instância no servidor…' : 'Gerando QR Code…'}
              </p>
            </div>
          )}

          {/* QR disponível / aguardando scan */}
          {(status === 'qr_ready' || status === 'awaiting_scan') && connection.qrCode && (
            <div style={{ position:'relative', background:'#060912' }}>
              <img src={connection.qrCode} alt="QR Code WhatsApp" style={{ display:'block', width:'100%', height:280, objectFit:'contain' }}/>
              {/* Timer overlay */}
              {timeLeft !== null && (
                <div style={{ position:'absolute', bottom:10, right:10, background:'rgba(0,0,0,0.75)', borderRadius:8, padding:'4px 10px', display:'flex', alignItems:'center', gap:5 }}>
                  <div style={{ width:6, height:6, borderRadius:'50%', background:timeLeft > 15 ? C.neon : C.amber, animation:'qr-pulse 1s ease-in-out infinite' }}/>
                  <span style={{ fontSize:11, fontWeight:700, color:C.t1 }}>{timeLeft}s</span>
                </div>
              )}
              {/* Expired overlay */}
              {timeLeft === 0 && (
                <div style={{ position:'absolute', inset:0, background:'rgba(4,7,15,0.85)', backdropFilter:'blur(4px)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:12 }}>
                  <AlertTriangle size={28} color={C.amber}/>
                  <p style={{ fontSize:13.5, fontWeight:700, color:C.t1 }}>QR Code expirado</p>
                  <button onClick={() => onRefreshQr(connection.id)}
                    style={{ display:'flex', alignItems:'center', gap:6, padding:'8px 16px', borderRadius:10, border:'none', background:C.amber, color:'#060912', fontSize:12.5, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>
                    <RefreshCw size={13}/> Gerar novo QR
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Conectando */}
          {status === 'connecting' && (
            <div style={{ height:280, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:16, background:'rgba(0,212,255,0.04)' }}>
              <Spinner color={C.cyan} size={36}/>
              <p style={{ fontSize:13, color:C.cyan }}>Verificando autenticação…</p>
              <p style={{ fontSize:11.5, color:C.t3 }}>Aguarde alguns segundos</p>
            </div>
          )}

          {/* Conectado */}
          {status === 'connected' && (
            <div style={{ height:280, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:14, background:'rgba(0,255,136,0.04)', animation:'qr-success .4s ease-out' }}>
              <div style={{ width:64, height:64, borderRadius:'50%', background:'rgba(0,255,136,0.12)', border:`2px solid ${C.neon}40`, display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Check size={28} color={C.neon}/>
              </div>
              <div style={{ textAlign:'center' }}>
                <p style={{ fontSize:15, fontWeight:700, color:C.neon, marginBottom:6 }}>WhatsApp conectado!</p>
                {connection.phoneNumber && (
                  <p style={{ fontSize:13, color:C.t1, fontFamily:"'JetBrains Mono',monospace" }}>{connection.phoneNumber}</p>
                )}
                <p style={{ fontSize:11.5, color:C.t3, marginTop:4 }}>Instância: {connection.instanceName}</p>
              </div>
            </div>
          )}

          {/* Erro */}
          {status === 'error' && (
            <div style={{ height:280, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:14, background:'rgba(255,80,80,0.04)' }}>
              <AlertTriangle size={36} color={C.red}/>
              <p style={{ fontSize:14, fontWeight:700, color:C.red }}>Falha na conexão</p>
              {connection.lastError && <p style={{ fontSize:12, color:C.t2 }}>{connection.lastError}</p>}
            </div>
          )}
        </div>

        {/* Instrução / ações */}
        {(status === 'qr_ready' || status === 'awaiting_scan') && timeLeft > 0 && (
          <div style={{ background:'rgba(255,255,255,0.03)', borderRadius:12, padding:'12px 14px', marginBottom:16, display:'flex', gap:12, alignItems:'flex-start' }}>
            <Smartphone size={16} color={C.t2} style={{ flexShrink:0, marginTop:1 }}/>
            <div>
              <p style={{ fontSize:12.5, fontWeight:600, color:C.t1, marginBottom:4 }}>Como escanear</p>
              <p style={{ fontSize:11.5, color:C.t2, lineHeight:1.6 }}>
                Abra o WhatsApp → <strong style={{ color:C.t1 }}>Dispositivos vinculados</strong> → <strong style={{ color:C.t1 }}>Vincular dispositivo</strong> → Aponte a câmera para o QR.
              </p>
            </div>
          </div>
        )}

        {/* Botões principais */}
        <div style={{ display:'flex', gap:8 }}>
          {status === 'connected' ? (
            <>
              <button onClick={onClose}
                style={{ flex:2, padding:'11px', borderRadius:13, border:'none', background:`linear-gradient(135deg,${C.neon},#00d4aa)`, color:'#060912', fontSize:13, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>
                ✓ Concluir
              </button>
              <button onClick={() => onDisconnect(connection.id)}
                style={{ flex:1, padding:'11px', borderRadius:13, border:'1px solid rgba(255,80,80,0.25)', background:'rgba(255,80,80,0.06)', color:C.red, fontSize:12.5, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
                Desconectar
              </button>
            </>
          ) : (status === 'awaiting_scan' || status === 'qr_ready') && timeLeft > 0 ? (
            <>
              <button onClick={onClose}
                style={{ flex:1, padding:'11px', borderRadius:13, border:`1px solid ${C.border}`, background:'transparent', color:C.t2, fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
                Cancelar
              </button>
              {/* Botão para simular conexão (demo) */}
              <button onClick={() => onMarkConnected(connection.id)}
                style={{ flex:2, padding:'11px', borderRadius:13, border:'none', background:`linear-gradient(135deg,#25d366,#1da851)`, color:'#fff', fontSize:13, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>
                📱 Simular leitura (demo)
              </button>
            </>
          ) : (
            <button onClick={onClose}
              style={{ flex:1, padding:'11px', borderRadius:13, border:`1px solid ${C.border}`, background:'transparent', color:C.t2, fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
              Fechar
            </button>
          )}
        </div>
      </div>
    </>
  )
}
