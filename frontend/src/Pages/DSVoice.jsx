// ─────────────────────────────────────────────────────────────────
//  DSVoice.jsx — DKW System v5
//  v5: PRODUTO REAL
//    - Biblioteca de áudios persistida (voiceStore)
//    - Criar / editar / deletar áudios
//    - Enviar áudio diretamente para uma conversa
//    - Histórico real de envios
//    - Agentes com toggle funcional
// ─────────────────────────────────────────────────────────────────
import { useState } from 'react'
import {
  Mic, Play, Pause, Plus, Trash2, Edit3, Send,
  CheckCircle, ToggleLeft, ToggleRight, X, Search,
  MessageSquare, Clock, Users, Zap, Volume2,
} from 'lucide-react'
import { useVoice, CATEGORIAS } from '../store/voiceStore'
import { useEntity }             from '../store/entityStore'
import { useChannel }            from '../store/channelStore'
import { useNavigateTo }         from '../store/navStore'

const C = {
  neon:'#00FF88', cyan:'#00d4ff', amber:'#ffb547', purple:'#b47aff',
  rose:'#ff6b9d', red:'#ff6060',
  bg:'rgba(12,17,32,0.9)', border:'rgba(255,255,255,0.07)',
  t1:'#e2e8f8', t2:'#7888a8', t3:'#3e4a60',
}

// ── Mini waveform visual ─────────────────────────────────────────
function Waveform({ color = C.neon, playing = false }) {
  const bars = [4,8,14,10,6,12,16,8,5,11,15,9,7,13]
  return (
    <div style={{ display:'flex', alignItems:'center', gap:2, height:20 }}>
      {bars.map((h,i) => (
        <div key={i} style={{
          width:2, height:h, borderRadius:1, background:color,
          opacity: playing ? 1 : 0.4,
          animation: playing ? `wv${i%3} .6s ease-in-out infinite alternate` : 'none',
          animationDelay: `${i * 0.05}s`
        }}/>
      ))}
      <style>{`
        @keyframes wv0{from{transform:scaleY(.5)}to{transform:scaleY(1.2)}}
        @keyframes wv1{from{transform:scaleY(.8)}to{transform:scaleY(0.4)}}
        @keyframes wv2{from{transform:scaleY(1)}to{transform:scaleY(.6)}}
      `}</style>
    </div>
  )
}

// ── Card de áudio da biblioteca ──────────────────────────────────
function AudioCard({ audio, onSend, onEdit, onDelete, onToggle }) {
  const [playing, setPlaying] = useState(false)
  const cat = CATEGORIAS.find(c => c.id === audio.categoria)

  return (
    <div style={{ background: C.bg, border: `1px solid ${audio.ativo ? C.border : 'rgba(255,255,255,0.03)'}`, borderRadius:16, padding:18, opacity: audio.ativo ? 1 : 0.55, transition:'all .18s' }}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:12, gap:10 }}>
        <div style={{ flex:1 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
            <Mic size={13} color={cat?.color ?? C.neon}/>
            <span style={{ fontSize:13.5, fontWeight:700, color:C.t1 }}>{audio.nome}</span>
          </div>
          {cat && <span style={{ fontSize:10, fontWeight:700, padding:'2px 8px', borderRadius:5, background:`${cat.color}14`, color:cat.color, border:`1px solid ${cat.color}28` }}>{cat.label}</span>}
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
          {/* Toggle ativo */}
          <button onClick={() => onToggle(audio.id)} style={{ background:'none', border:'none', cursor:'pointer', color: audio.ativo ? C.neon : C.t3, display:'flex', padding:0 }} title={audio.ativo ? 'Desativar' : 'Ativar'}>
            {audio.ativo ? <ToggleRight size={20}/> : <ToggleLeft size={20}/>}
          </button>
          <button onClick={() => onEdit(audio)} style={{ width:28, height:28, borderRadius:8, background:'rgba(255,255,255,0.04)', border:`1px solid ${C.border}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:C.t2 }}>
            <Edit3 size={12}/>
          </button>
          <button onClick={() => onDelete(audio.id)} style={{ width:28, height:28, borderRadius:8, background:'rgba(255,80,80,0.06)', border:'1px solid rgba(255,80,80,0.15)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:C.red }}>
            <Trash2 size={12}/>
          </button>
        </div>
      </div>

      {/* Player */}
      <div style={{ display:'flex', alignItems:'center', gap:12, background:'rgba(255,255,255,0.03)', borderRadius:10, padding:'10px 12px', marginBottom:12 }}>
        <button onClick={() => setPlaying(p => !p)} style={{ width:32, height:32, borderRadius:'50%', background:`${C.neon}18`, border:`1.5px solid ${C.neon}40`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:C.neon, flexShrink:0 }}>
          {playing ? <Pause size={13}/> : <Play size={13}/>}
        </button>
        <Waveform color={C.neon} playing={playing}/>
        <span style={{ fontSize:11.5, color:C.t2, marginLeft:'auto', flexShrink:0 }}>{audio.duracao}</span>
      </div>

      {/* Transcrição */}
      {audio.transcricao && (
        <p style={{ fontSize:11.5, color:C.t2, lineHeight:1.6, marginBottom:12, borderLeft:`2px solid ${C.border}`, paddingLeft:10, fontStyle:'italic' }}>
          "{audio.transcricao.slice(0, 120)}{audio.transcricao.length > 120 ? '…' : ''}"
        </p>
      )}

      {/* Footer */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ fontSize:11, color:C.t3 }}>
          <span style={{ color:C.t2, fontWeight:600 }}>{audio.usos}</span> usos · {audio.voz}
        </div>
        <button
          onClick={() => onSend(audio)}
          disabled={!audio.ativo}
          style={{ display:'flex', alignItems:'center', gap:6, padding:'6px 12px', borderRadius:9, background: audio.ativo ? 'rgba(0,255,136,0.1)' : 'rgba(255,255,255,0.04)', border:`1px solid ${audio.ativo ? 'rgba(0,255,136,0.25)' : C.border}`, color: audio.ativo ? C.neon : C.t3, fontSize:11.5, fontWeight:600, cursor: audio.ativo ? 'pointer' : 'not-allowed', fontFamily:'inherit', transition:'all .15s' }}
        >
          <Send size={11}/> Enviar
        </button>
      </div>
    </div>
  )
}

// ── Modal: Criar / Editar áudio ──────────────────────────────────
function AudioModal({ audio, onClose, onSave }) {
  const [form, setForm] = useState({
    nome:        audio?.nome        ?? '',
    categoria:   audio?.categoria   ?? 'abordagem',
    transcricao: audio?.transcricao ?? '',
    duracao:     audio?.duracao     ?? '0:20',
    voz:         audio?.voz         ?? 'Sofia (Feminina, BR)',
  })
  const [errors, setErrors] = useState({})
  const set = (k,v) => setForm(p => ({...p,[k]:v}))

  const validate = () => {
    const e = {}
    if (!form.nome.trim()) e.nome = 'Nome obrigatório'
    if (!form.transcricao.trim()) e.transcricao = 'Script do áudio obrigatório'
    setErrors(e); return Object.keys(e).length === 0
  }
  const handleSave = () => { if (!validate()) return; onSave(form); onClose() }

  return (
    <>
      <div onClick={onClose} style={{ position:'fixed', inset:0, zIndex:200, background:'rgba(6,9,18,0.75)', backdropFilter:'blur(8px)' }}/>
      <div style={{ position:'fixed', top:'50%', left:'50%', transform:'translate(-50%,-50%)', zIndex:201, width:500, background:'rgba(10,14,26,0.99)', border:`1px solid ${C.border}`, borderRadius:20, padding:26, maxHeight:'85vh', overflowY:'auto' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
          <h3 style={{ fontFamily:"'Outfit',sans-serif", fontSize:17, fontWeight:800, color:C.t1 }}>{audio ? 'Editar Áudio' : 'Novo Áudio'}</h3>
          <button onClick={onClose} style={{ width:30, height:30, borderRadius:9, border:`1px solid ${C.border}`, background:'transparent', color:C.t3, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}><X size={14}/></button>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div>
            <label style={{ fontSize:11.5, fontWeight:600, color:C.t2, display:'block', marginBottom:5 }}>Nome do Áudio *</label>
            <input value={form.nome} onChange={e=>set('nome',e.target.value)} placeholder="Ex: Follow-up Proposta"
              style={{ width:'100%', background:'rgba(255,255,255,0.04)', border:`1px solid ${errors.nome?C.red:C.border}`, borderRadius:10, padding:'9px 12px', fontSize:13, color:C.t1, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}
              onFocus={e=>e.target.style.borderColor=C.neon} onBlur={e=>e.target.style.borderColor=errors.nome?C.red:C.border}
            />
            {errors.nome && <span style={{ fontSize:11, color:C.red, marginTop:3, display:'block' }}>{errors.nome}</span>}
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <div>
              <label style={{ fontSize:11.5, fontWeight:600, color:C.t2, display:'block', marginBottom:5 }}>Categoria</label>
              <select value={form.categoria} onChange={e=>set('categoria',e.target.value)}
                style={{ width:'100%', background:'rgba(10,14,26,0.98)', border:`1px solid ${C.border}`, borderRadius:10, padding:'9px 12px', fontSize:13, color:C.t1, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}>
                {CATEGORIAS.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize:11.5, fontWeight:600, color:C.t2, display:'block', marginBottom:5 }}>Voz</label>
              <select value={form.voz} onChange={e=>set('voz',e.target.value)}
                style={{ width:'100%', background:'rgba(10,14,26,0.98)', border:`1px solid ${C.border}`, borderRadius:10, padding:'9px 12px', fontSize:13, color:C.t1, fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}>
                <option value="Sofia (Feminina, BR)">Sofia — Feminina BR</option>
                <option value="Ricardo (Masculino, BR)">Ricardo — Masculino BR</option>
                <option value="Carla (Feminina, BR)">Carla — Feminina BR</option>
                <option value="Marcos (Masculino, BR)">Marcos — Masculino BR</option>
              </select>
            </div>
          </div>
          <div>
            <label style={{ fontSize:11.5, fontWeight:600, color:C.t2, display:'block', marginBottom:5 }}>Script do Áudio *</label>
            <textarea value={form.transcricao} onChange={e=>set('transcricao',e.target.value)} rows={5}
              placeholder="Escreva exatamente o que a IA deve falar neste áudio..."
              style={{ width:'100%', background:'rgba(255,255,255,0.04)', border:`1px solid ${errors.transcricao?C.red:C.border}`, borderRadius:10, padding:'10px 12px', fontSize:13, color:C.t1, fontFamily:'inherit', outline:'none', resize:'vertical', boxSizing:'border-box', lineHeight:1.6 }}
              onFocus={e=>e.target.style.borderColor=C.neon} onBlur={e=>e.target.style.borderColor=errors.transcricao?C.red:C.border}
            />
            {errors.transcricao && <span style={{ fontSize:11, color:C.red, marginTop:3, display:'block' }}>{errors.transcricao}</span>}
          </div>
          <div>
            <label style={{ fontSize:11.5, fontWeight:600, color:C.t2, display:'block', marginBottom:5 }}>Duração estimada</label>
            <input value={form.duracao} onChange={e=>set('duracao',e.target.value)} placeholder="0:20"
              style={{ width:120, background:'rgba(255,255,255,0.04)', border:`1px solid ${C.border}`, borderRadius:10, padding:'9px 12px', fontSize:13, color:C.t1, fontFamily:'inherit', outline:'none' }}/>
          </div>
        </div>
        <div style={{ display:'flex', gap:10, marginTop:22 }}>
          <button onClick={onClose} style={{ flex:1, padding:'10px', borderRadius:12, border:`1px solid ${C.border}`, background:'transparent', color:C.t2, fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>Cancelar</button>
          <button onClick={handleSave} style={{ flex:2, padding:'10px', borderRadius:12, border:'none', background:`linear-gradient(135deg,${C.purple},#8855cc)`, color:'#fff', fontSize:13, fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>
            ✓ {audio ? 'Salvar' : 'Criar Áudio'}
          </button>
        </div>
      </div>
    </>
  )
}

// ── Modal: Enviar áudio para conversa ────────────────────────────
function EnviarModal({ audio, onClose }) {
  const { leads } = useEntity()
  const { registerSend } = useVoice()
  const navigate = useNavigateTo()
  const [selectedLead, setSelectedLead] = useState('')
  const [enviado, setEnviado] = useState(false)

  const leadsComConv = leads.filter(l => l.convId)
  const { connections } = useChannel()
  const activeChannels = connections.filter(c => c.status === 'connected')

  const handleEnviar = () => {
    if (!selectedLead) return
    const lead = leads.find(l => l.id === selectedLead)
    if (!lead) return
    registerSend(audio.id, lead.nome, lead.convId)
    setEnviado(true)
    setTimeout(() => {
      onClose()
      navigate('conversas', { convId: lead.convId })
    }, 1200)
  }

  return (
    <>
      <div onClick={onClose} style={{ position:'fixed', inset:0, zIndex:200, background:'rgba(6,9,18,0.75)', backdropFilter:'blur(8px)' }}/>
      <div style={{ position:'fixed', top:'50%', left:'50%', transform:'translate(-50%,-50%)', zIndex:201, width:440, background:'rgba(10,14,26,0.99)', border:`1px solid ${C.border}`, borderRadius:20, padding:26 }}>
        {enviado ? (
          <div style={{ textAlign:'center', padding:'24px 0' }}>
            <CheckCircle size={40} color={C.neon} style={{ marginBottom:12 }}/>
            <div style={{ fontSize:15, fontWeight:700, color:C.t1 }}>Áudio enviado!</div>
            <div style={{ fontSize:12, color:C.t2, marginTop:6 }}>Redirecionando para a conversa...</div>
          </div>
        ) : (
          <>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
              <h3 style={{ fontFamily:"'Outfit',sans-serif", fontSize:17, fontWeight:800, color:C.t1 }}>Enviar Áudio</h3>
              <button onClick={onClose} style={{ width:30, height:30, borderRadius:9, border:`1px solid ${C.border}`, background:'transparent', color:C.t3, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}><X size={14}/></button>
            </div>
            <div style={{ background:'rgba(255,255,255,0.03)', borderRadius:12, padding:'12px 14px', marginBottom:18, display:'flex', alignItems:'center', gap:10 }}>
              <Mic size={16} color={C.purple}/>
              <div>
                <div style={{ fontSize:13, fontWeight:600, color:C.t1 }}>{audio.nome}</div>
                <div style={{ fontSize:11, color:C.t2 }}>{audio.duracao} · {audio.voz}</div>
              </div>
            </div>
            <div style={{ marginBottom:18 }}>
              <label style={{ fontSize:11.5, fontWeight:600, color:C.t2, display:'block', marginBottom:8 }}>Escolha o lead / conversa</label>
              <select value={selectedLead} onChange={e=>setSelectedLead(e.target.value)}
                style={{ width:'100%', background:'rgba(10,14,26,0.98)', border:`1px solid ${selectedLead?C.neon:C.border}`, borderRadius:10, padding:'10px 12px', fontSize:13, color:C.t1, fontFamily:'inherit', outline:'none' }}>
                <option value="">— Selecione um lead —</option>
                {leadsComConv.map(l => <option key={l.id} value={l.id}>{l.nome} · {l.empresa}</option>)}
              </select>
            </div>
            <div style={{ display:'flex', gap:10 }}>
              <button onClick={onClose} style={{ flex:1, padding:'10px', borderRadius:12, border:`1px solid ${C.border}`, background:'transparent', color:C.t2, fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>Cancelar</button>
              <button onClick={handleEnviar} disabled={!selectedLead}
                style={{ flex:2, padding:'10px', borderRadius:12, border:'none', background: selectedLead ? `linear-gradient(135deg,${C.neon},#00d4aa)` : 'rgba(255,255,255,0.05)', color: selectedLead ? '#060912' : C.t3, fontSize:13, fontWeight:700, cursor: selectedLead ? 'pointer' : 'not-allowed', fontFamily:'inherit' }}>
                <Send size={13} style={{ marginRight:6, verticalAlign:'middle' }}/>Enviar na Conversa
              </button>
            </div>
          </>
        )}
      </div>
    </>
  )
}

// ── Página principal ──────────────────────────────────────────────
export default function DSVoice() {
  const { library, historico, addAudio, updateAudio, deleteAudio, toggleAudio } = useVoice()
  const [activeTab, setActiveTab]   = useState('biblioteca')
  const [busca, setBusca]           = useState('')
  const [catFiltro, setCatFiltro]   = useState('todos')
  const [modalAudio, setModalAudio] = useState(null)   // null | 'novo' | objeto
  const [enviarAudio, setEnviarAudio] = useState(null)

  const filtrados = library.filter(a => {
    if (catFiltro !== 'todos' && a.categoria !== catFiltro) return false
    if (busca && !a.nome.toLowerCase().includes(busca.toLowerCase()) && !a.transcricao.toLowerCase().includes(busca.toLowerCase())) return false
    return true
  })

  const totalUsos = library.reduce((s, a) => s + (a.usos ?? 0), 0)
  const ativos    = library.filter(a => a.ativo).length

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
      <style>{`
        @keyframes wv0{from{transform:scaleY(.5)}to{transform:scaleY(1.2)}}
        @keyframes wv1{from{transform:scaleY(.8)}to{transform:scaleY(0.4)}}
        @keyframes wv2{from{transform:scaleY(1)}to{transform:scaleY(.6)}}
      `}</style>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div>
          <div style={{ fontSize:'9.5px', fontWeight:700, letterSpacing:'0.18em', textTransform:'uppercase', color:'rgba(180,122,255,0.5)', marginBottom:4 }}>Voz</div>
          <h2 style={{ fontFamily:"'Outfit',sans-serif", fontSize:'22px', fontWeight:800, color:C.t1 }}>DS Voice</h2>
          <p style={{ fontSize:'13px', color:C.t2, marginTop:3 }}>
            {library.length} áudios · {ativos} ativos · {totalUsos} envios totais
          </p>
        </div>
        <button onClick={() => setModalAudio('novo')}
          style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 18px', borderRadius:'14px', border:'none', cursor:'pointer', background:`linear-gradient(135deg,${C.purple},#8855cc)`, color:'#fff', fontSize:'13px', fontWeight:700, fontFamily:'inherit', boxShadow:'0 4px 20px rgba(180,122,255,0.35)' }}>
          <Plus size={14}/> Novo Áudio
        </button>
      </div>

      {/* KPIs */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10 }}>
        {[
          { icon:Mic,          label:'Biblioteca',   value:library.length, color:C.purple },
          { icon:ToggleRight,  label:'Ativos',       value:ativos,          color:C.neon   },
          { icon:Send,         label:'Enviados',     value:historico.length,color:C.cyan   },
          { icon:Volume2,      label:'Usos totais',  value:totalUsos,       color:C.amber  },
        ].map(k => (
          <div key={k.label} style={{ background:C.bg, border:`1px solid ${C.border}`, borderRadius:14, padding:'14px 16px', display:'flex', alignItems:'center', gap:12 }}>
            <div style={{ width:36, height:36, borderRadius:11, background:`${k.color}14`, border:`1px solid ${k.color}28`, display:'flex', alignItems:'center', justifyContent:'center', color:k.color }}>
              <k.icon size={15}/>
            </div>
            <div>
              <div style={{ fontSize:20, fontWeight:800, color:C.t1, fontFamily:"'Outfit',sans-serif" }}>{k.value}</div>
              <div style={{ fontSize:11, color:C.t3 }}>{k.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:0, borderBottom:`1px solid ${C.border}` }}>
        {[['biblioteca','Biblioteca'],['historico','Histórico de Envios']].map(([k,l]) => (
          <button key={k} onClick={() => setActiveTab(k)}
            style={{ padding:'10px 18px', borderRadius:'10px 10px 0 0', border:'none', background:'transparent', color: activeTab===k ? C.purple : C.t2, fontSize:13, fontWeight: activeTab===k ? 700 : 500, cursor:'pointer', fontFamily:'inherit', borderBottom: activeTab===k ? `2px solid ${C.purple}` : '2px solid transparent', transition:'all .15s', marginBottom:-1 }}>
            {l}
          </button>
        ))}
      </div>

      {activeTab === 'biblioteca' && (
        <>
          {/* Filtros */}
          <div style={{ display:'flex', gap:10, alignItems:'center', flexWrap:'wrap' }}>
            <div style={{ flex:1, minWidth:200, display:'flex', alignItems:'center', gap:8, background:C.bg, border:`1px solid ${C.border}`, borderRadius:12, padding:'8px 12px' }}>
              <Search size={14} color={C.t3}/>
              <input value={busca} onChange={e=>setBusca(e.target.value)} placeholder="Buscar áudio ou script..."
                style={{ flex:1, background:'transparent', border:'none', outline:'none', fontSize:13, color:C.t1, fontFamily:'inherit' }}/>
            </div>
            <div style={{ display:'flex', gap:5, }}>
              <button onClick={() => setCatFiltro('todos')} style={{ padding:'6px 12px', borderRadius:8, fontSize:11, fontWeight:600, fontFamily:'inherit', background: catFiltro==='todos'?'rgba(255,255,255,0.08)':'transparent', border:`1px solid ${catFiltro==='todos'?'rgba(255,255,255,0.2)':C.border}`, color: catFiltro==='todos'?C.t1:C.t3, cursor:'pointer' }}>Todos</button>
              {CATEGORIAS.map(c => (
                <button key={c.id} onClick={() => setCatFiltro(c.id)} style={{ padding:'6px 12px', borderRadius:8, fontSize:11, fontWeight:600, fontFamily:'inherit', background: catFiltro===c.id?`${c.color}12`:'transparent', border:`1px solid ${catFiltro===c.id?`${c.color}30`:C.border}`, color: catFiltro===c.id?c.color:C.t3, cursor:'pointer' }}>{c.label}</button>
              ))}
            </div>
          </div>

          {/* Grid de áudios */}
          {filtrados.length > 0 ? (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))', gap:14 }}>
              {filtrados.map(a => (
                <AudioCard key={a.id} audio={a}
                  onSend={setEnviarAudio}
                  onEdit={audio => setModalAudio(audio)}
                  onDelete={id => { if (window.confirm('Excluir este áudio?')) deleteAudio(id) }}
                  onToggle={toggleAudio}
                />
              ))}
            </div>
          ) : (
            <div style={{ textAlign:'center', padding:'48px 24px', color:C.t3 }}>
              <div style={{ fontSize:32, marginBottom:12 }}>🎙️</div>
              <div style={{ fontSize:14, color:C.t2 }}>Nenhum áudio encontrado</div>
              <div style={{ fontSize:12, marginTop:4 }}>Clique em "Novo Áudio" para criar o primeiro</div>
            </div>
          )}
        </>
      )}

      {activeTab === 'historico' && (
        <div>
          {historico.length > 0 ? (
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {historico.map(h => {
                const audio = library.find(a => a.id === h.audioId)
                return (
                  <div key={h.id} style={{ display:'flex', alignItems:'center', gap:14, padding:'13px 16px', background:C.bg, border:`1px solid ${C.border}`, borderRadius:13 }}>
                    <div style={{ width:36, height:36, borderRadius:11, background:'rgba(180,122,255,0.1)', border:'1px solid rgba(180,122,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center', color:C.purple, flexShrink:0 }}>
                      <Mic size={15}/>
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:600, color:C.t1 }}>{h.audioNome}</div>
                      <div style={{ fontSize:11.5, color:C.t2, marginTop:2 }}>Para: {h.leadNome} · {h.enviadoEm}</div>
                    </div>
                    <span style={{ fontSize:10, fontWeight:700, padding:'3px 8px', borderRadius:6, background: h.status==='ouvido'?'rgba(0,255,136,0.1)':'rgba(0,212,255,0.1)', color: h.status==='ouvido'?C.neon:C.cyan, border:`1px solid ${h.status==='ouvido'?'rgba(0,255,136,0.25)':'rgba(0,212,255,0.25)'}` }}>
                      {h.status === 'ouvido' ? '✓ Ouvido' : 'Entregue'}
                    </span>
                  </div>
                )
              })}
            </div>
          ) : (
            <div style={{ textAlign:'center', padding:'48px 24px', color:C.t3 }}>
              <div style={{ fontSize:32, marginBottom:12 }}>📤</div>
              <div style={{ fontSize:14, color:C.t2 }}>Nenhum áudio enviado ainda</div>
            </div>
          )}
        </div>
      )}

      {/* Modais */}
      {(modalAudio === 'novo' || (modalAudio && typeof modalAudio === 'object')) && (
        <AudioModal
          audio={typeof modalAudio === 'object' ? modalAudio : null}
          onClose={() => setModalAudio(null)}
          onSave={(form) => {
            if (typeof modalAudio === 'object') updateAudio(modalAudio.id, form)
            else addAudio(form)
          }}
        />
      )}
      {enviarAudio && (
        <EnviarModal audio={enviarAudio} onClose={() => setEnviarAudio(null)}/>
      )}
    </div>
  )
}
