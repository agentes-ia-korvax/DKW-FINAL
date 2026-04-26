// ─────────────────────────────────────────────────────────────────
//  Navbar.jsx — SaaS Premium Topbar · Plataforma em uso real
// ─────────────────────────────────────────────────────────────────
import { useState } from 'react'
import { useAuth } from '../../store/authStore'
import { useTheme } from '../../store/themeStore'
import { Sun, Moon, LogOut } from 'lucide-react'
import {
  Menu, Search, Bell, ChevronDown, Bot, Zap, Radio,
  Briefcase, Headphones, Globe, Puzzle, Sparkles,
  Command, Shield, Wifi, AlertTriangle, Check, X,
  Clock, MessageSquare, Activity, Phone, User,
} from 'lucide-react'

const NAV_MODULES = [
  { id:'ia',          label:'IA Agente',   Icon:Bot,        badge:'Novo' },
  { id:'automacoes',  label:'Automações',  Icon:Zap },
  { id:'canais',      label:'Canais',      Icon:Radio },
  { id:'crm',         label:'CRM',         Icon:Briefcase },
  { id:'atendimento', label:'Atendimento', Icon:Headphones },
  { id:'whitelabel',  label:'White Label', Icon:Globe },
  { id:'integracoes', label:'Integrações', Icon:Puzzle },
]

const NOTIFICATIONS = [
  { id:1, type:'mensagem', icon:MessageSquare, color:'#00FF88', title:'Nova mensagem urgente', sub:'Maria Silva · Startup Fintech X', time:'2 min', unread:true },
  { id:2, type:'atividade', icon:Activity, color:'#ffb547', title:'Follow-up vencido', sub:'Carlos Rocha · Distribuidora Nacional', time:'1h', unread:true },
  { id:3, type:'ligacao', icon:Phone, color:'#ff6060', title:'3 chamadas perdidas', sub:'Linha +55 (11) 3000-0000', time:'2h', unread:true },
  { id:4, type:'sistema', icon:Check, color:'#00d4ff', title:'Automação concluída', sub:'Boas-vindas ao Lead · 47 execuções', time:'3h', unread:false },
]

function NotificationPanel({ onClose }) {
  return (
    <div style={{ position:'absolute', top:'calc(100% + 10px)', right:0, width:340, background:'rgba(10,15,26,0.99)', border:'1px solid rgba(255,255,255,0.09)', borderRadius:16, boxShadow:'0 24px 64px rgba(0,0,0,0.8)', zIndex:200, overflow:'hidden' }}>
      <div style={{ padding:'14px 16px', borderBottom:'1px solid rgba(255,255,255,0.07)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div>
          <p style={{ fontSize:13, fontWeight:700, color:'#e2e8f8' }}>Notificações</p>
          <p style={{ fontSize:11, color:'#5a6480' }}>3 não lidas</p>
        </div>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          <button style={{ fontSize:11, color:'#00FF88', background:'none', border:'none', cursor:'pointer', fontFamily:'inherit' }}>Marcar todas</button>
          <button onClick={onClose} style={{ color:'#5a6480', background:'none', border:'none', cursor:'pointer', display:'flex', alignItems:'center' }}><X size={14}/></button>
        </div>
      </div>
      {NOTIFICATIONS.map(n => (
        <div key={n.id} style={{ display:'flex', gap:12, padding:'12px 16px', borderBottom:'1px solid rgba(255,255,255,0.04)', background:n.unread?'rgba(0,255,136,0.03)':'transparent', cursor:'pointer', transition:'background .15s' }}
          onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.04)' }}
          onMouseLeave={e => { e.currentTarget.style.background=n.unread?'rgba(0,255,136,0.03)':'transparent' }}>
          <div style={{ width:34, height:34, borderRadius:10, background:`${n.color}18`, border:`1px solid ${n.color}28`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <n.icon size={15} style={{ color:n.color }}/>
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:8 }}>
              <p style={{ fontSize:12.5, fontWeight:600, color:'#e2e8f8', lineHeight:1.3 }}>{n.title}</p>
              {n.unread && <div style={{ width:7, height:7, borderRadius:'50%', background:'#00FF88', flexShrink:0, marginTop:3, boxShadow:'0 0 5px rgba(0,255,136,0.6)' }}/>}
            </div>
            <p style={{ fontSize:11, color:'#5a6480', marginTop:2 }}>{n.sub}</p>
            <p style={{ fontSize:10, color:'#3e4a60', marginTop:3 }}>{n.time} atrás</p>
          </div>
        </div>
      ))}
      <div style={{ padding:'10px 16px', textAlign:'center' }}>
        <button style={{ fontSize:12, color:'#00d4ff', background:'none', border:'none', cursor:'pointer', fontFamily:'inherit', fontWeight:500 }}>Ver todas as notificações →</button>
      </div>
    </div>
  )
}

export default function Navbar({ pageTitle, onSidebarToggle }) {
  const [activeModule, setActiveModule] = useState('ia')
  const { user, workspace, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [searchOpen, setSearchOpen]     = useState(false)
  const [notifOpen, setNotifOpen]       = useState(false)

  return (
    <header className="fixed top-0 right-0 left-0 z-20"
      style={{ background:'rgba(6,9,18,0.94)', backdropFilter:'blur(20px)', WebkitBackdropFilter:'blur(20px)', boxShadow:'0 1px 0 rgba(255,255,255,0.05), 0 8px 40px rgba(0,0,0,0.5)' }}>

      {/* ── Row 1 ── */}
      <div className="flex items-center h-[64px] px-4 gap-3"
        style={{ borderBottom:'1px solid rgba(255,255,255,0.05)' }}>

        <button onClick={onSidebarToggle}
          className="flex-shrink-0 p-2 rounded-xl transition-all duration-200"
          style={{ color:'rgba(168,180,208,0.6)' }}
          onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.06)'; e.currentTarget.style.color='#c8d4ec' }}
          onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='rgba(168,180,208,0.6)' }}>
          <Menu size={19}/>
        </button>

        {/* Breadcrumb + title */}
        <div className="hidden sm:flex flex-col min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="font-display text-[15px] font-700 text-ink-primary leading-none truncate">{pageTitle}</h1>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full animate-blink-dot" style={{ background:'#00FF88', boxShadow:'0 0 5px rgba(0,255,136,0.7)' }}/>
            <p className="text-[11px]" style={{ color:'rgba(168,180,208,0.45)' }}>Sistema online · Latência: 42ms</p>
          </div>
        </div>

        <div className="flex-1"/>

        {/* Search */}
        <div className={`transition-all duration-250 ${searchOpen?'w-72':'w-auto'}`}>
          {searchOpen ? (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
              style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(0,255,136,0.25)' }}>
              <Search size={13} style={{ color:'rgba(0,255,136,0.6)' }} className="flex-shrink-0"/>
              <input autoFocus onBlur={() => setSearchOpen(false)}
                placeholder="Buscar no sistema..."
                className="bg-transparent text-[13px] text-ink-primary placeholder:text-ink-secondary outline-none w-full"
                style={{ caretColor:'#00FF88' }}/>
              <kbd className="text-[9px] px-1.5 py-0.5 rounded font-mono" style={{ background:'rgba(255,255,255,0.07)', color:'rgba(168,180,208,0.4)' }}>ESC</kbd>
            </div>
          ) : (
            <button onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl transition-all duration-200"
              style={{ color:'rgba(168,180,208,0.5)', border:'1px solid rgba(255,255,255,0.06)' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(0,255,136,0.2)'; e.currentTarget.style.color='#c8d4ec' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.06)'; e.currentTarget.style.color='rgba(168,180,208,0.5)' }}>
              <Search size={15}/>
              <span className="hidden md:inline text-[12px] font-medium">Buscar</span>
              <span className="hidden md:flex items-center gap-0.5 ml-1">
                <Command size={9} style={{ color:'rgba(168,180,208,0.3)' }}/>
                <span style={{ color:'rgba(168,180,208,0.3)', fontSize:10 }}>K</span>
              </span>
            </button>
          )}
        </div>

        {/* Status pill */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl"
          style={{ background:'rgba(0,255,136,0.06)', border:'1px solid rgba(0,255,136,0.12)' }}>
          <span className="w-1.5 h-1.5 rounded-full animate-blink-dot" style={{ background:'#00FF88' }}/>
          <span className="text-[11px] font-medium" style={{ color:'rgba(0,255,136,0.7)' }}>Todos os sistemas operacionais</span>
        </div>

        {/* Notifications */}
        <div style={{ position:'relative' }}>
          <button className="relative p-2 rounded-xl transition-all duration-200"
            style={{ color: notifOpen?'#00FF88':'rgba(168,180,208,0.6)' }}
            onClick={() => setNotifOpen(o=>!o)}
            onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.06)'; e.currentTarget.style.color='#c8d4ec' }}
            onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color=notifOpen?'#00FF88':'rgba(168,180,208,0.6)' }}>
            <Bell size={17}/>
            <span className="absolute top-1.5 right-1.5 w-3.5 h-3.5 rounded-full text-[8px] font-bold flex items-center justify-center leading-none"
              style={{ background:'#ff6060', color:'#fff', boxShadow:'0 0 6px rgba(255,80,80,0.6)' }}>3</span>
          </button>
          {notifOpen && <NotificationPanel onClose={() => setNotifOpen(false)}/>}
        </div>

        <div className="w-px h-5 mx-1" style={{ background:'rgba(255,255,255,0.08)' }}/>

        {/* User */}
        <button className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl transition-all duration-200"
          style={{ border:'1px solid transparent' }}
          onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.05)'; e.currentTarget.style.borderColor='rgba(255,255,255,0.08)' }}
          onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.borderColor='transparent' }}>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-bold flex-shrink-0"
            style={{ background:'linear-gradient(135deg,#00FF88,#00b5e8)', color:'#060912' }}>{user?.avatarInitials ?? 'DK'}</div>
          <div className="hidden sm:block text-left">
            <p className="text-[12px] font-semibold text-ink-primary leading-none">{user?.name ?? 'DKW Admin'}</p>
            <p className="text-[10px] leading-tight mt-0.5" style={{ color:'rgba(0,255,136,0.6)' }}>{workspace?.name ?? 'Workspace'}</p>
          </div>
          <ChevronDown size={12} className="hidden sm:block" style={{ color:'rgba(168,180,208,0.4)' }}/>
        </button>

        <button onClick={toggleTheme} title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
          style={{ width:32, height:32, borderRadius:9, border:'1px solid rgba(255,255,255,0.08)', background:'transparent', color:'rgba(168,180,208,0.6)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
          {theme === 'dark' ? <Sun size={15}/> : <Moon size={15}/>}
        </button>
        <button onClick={logout} title="Sair"
          style={{ width:32, height:32, borderRadius:9, border:'1px solid rgba(255,96,96,0.2)', background:'rgba(255,96,96,0.06)', color:'rgba(255,96,96,0.7)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
          <LogOut size={14}/>
        </button>
      </div>

      {/* ── Row 2: module pills ── */}
      <div className="flex items-center h-[42px] px-4 gap-1 overflow-x-auto">
        {NAV_MODULES.map(({ id, label, Icon, badge }) => (
          <button key={id} onClick={() => setActiveModule(id)}
            className={`nav-pill flex-shrink-0 ${activeModule===id?'active':''}`}>
            <Icon size={12} className="flex-shrink-0"/>
            <span>{label}</span>
            {badge && <span style={{ fontSize:8, padding:'1px 4px', borderRadius:4, background:'rgba(0,255,136,0.15)', color:'#00FF88', border:'1px solid rgba(0,255,136,0.25)', fontWeight:800, letterSpacing:'0.03em' }}>{badge}</span>}
          </button>
        ))}
        <div className="ml-auto flex-shrink-0 flex items-center gap-3">
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg"
            style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
            <Shield size={10} style={{ color:'rgba(168,180,208,0.4)' }}/>
            <span className="text-[10px]" style={{ color:'rgba(168,180,208,0.35)' }}>SSL · LGPD</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full animate-blink-dot" style={{ background:'#00FF88' }}/>
            <span className="text-[11px] font-medium hidden sm:inline" style={{ color:'rgba(168,180,208,0.45)' }}>Sistema online</span>
          </div>
        </div>
      </div>
    </header>
  )
}
