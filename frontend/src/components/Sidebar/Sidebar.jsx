// ─────────────────────────────────────────────────────────────────
//  Sidebar.jsx — SaaS Premium · Estrutura de Produto Real
// ─────────────────────────────────────────────────────────────────
import React, { useState } from 'react'
import {
  LayoutDashboard, BarChart2, MessageSquare, Mic2,
  Briefcase, Activity, Phone, Users, Navigation2,
  Wrench, Settings, HelpCircle, Zap, GitBranch,
  Webhook, Handshake, ChevronDown, X, Sparkles,
  Target,
} from 'lucide-react'

function Badge({ label, type = 'default', count }) {
  const s = {
    neon:   { bg:'rgba(0,255,136,0.12)',  color:'#00FF88', border:'rgba(0,255,136,0.28)' },
    cyan:   { bg:'rgba(0,212,255,0.12)',  color:'#00d4ff', border:'rgba(0,212,255,0.28)' },
    purple: { bg:'rgba(180,122,255,0.12)',color:'#b47aff', border:'rgba(180,122,255,0.28)' },
    amber:  { bg:'rgba(255,181,71,0.12)', color:'#ffb547', border:'rgba(255,181,71,0.28)' },
    rose:   { bg:'rgba(255,107,157,0.12)',color:'#ff6b9d', border:'rgba(255,107,157,0.28)' },
    red:    { bg:'rgba(255,80,80,0.18)',  color:'#ff6060', border:'rgba(255,80,80,0.3)' },
    default:{ bg:'rgba(255,255,255,0.06)',color:'#7888a8', border:'rgba(255,255,255,0.1)' },
  }[type] ?? { bg:'rgba(255,255,255,0.06)',color:'#7888a8',border:'rgba(255,255,255,0.1)' }

  if (count !== undefined) {
    return (
      <span style={{ fontSize:9, fontWeight:800, minWidth:18, height:16, padding:'0 5px', borderRadius:8, background:s.bg, color:s.color, border:`1px solid ${s.border}`, display:'inline-flex', alignItems:'center', justifyContent:'center' }}>
        {count > 99 ? '99+' : count}
      </span>
    )
  }
  return (
    <span style={{ fontSize:8.5, fontWeight:800, letterSpacing:'0.05em', textTransform:'uppercase', padding:'2px 6px', borderRadius:5, background:s.bg, color:s.color, border:`1px solid ${s.border}`, lineHeight:1 }}>
      {label}
    </span>
  )
}

function SaasLogo({ collapsed }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex-shrink-0">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background:'linear-gradient(135deg,#00FF88 0%,#00b5e8 100%)', boxShadow:'0 0 18px rgba(0,255,136,0.45)' }}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M2 15L9 3L16 15H2Z" fill="rgba(6,9,18,0.9)"/>
            <circle cx="9" cy="10" r="2.8" fill="rgba(6,9,18,0.9)"/>
            <circle cx="9" cy="10" r="1.4" fill="white"/>
          </svg>
        </div>
        <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2"
          style={{ background:'#00FF88', borderColor:'#070b14', boxShadow:'0 0 6px rgba(0,255,136,0.8)' }}/>
      </div>
      {!collapsed && (
        <div className="animate-fade-in leading-none">
          <div className="font-display text-[17px] font-700 tracking-tight text-ink-primary">
            DKW <span style={{ color:'#00FF88' }}>System</span>
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-[9px] font-semibold tracking-[0.18em] uppercase" style={{ color:'rgba(0,255,136,0.45)' }}>Platform</span>
            <span style={{ fontSize:8, padding:'1px 5px', borderRadius:4, background:'rgba(0,212,255,0.12)', color:'#00d4ff', border:'1px solid rgba(0,212,255,0.2)', fontWeight:700 }}>v2.4</span>
          </div>
        </div>
      )}
    </div>
  )
}

function SectionLabel({ label, collapsed }) {
  if (collapsed) return <div className="my-3 mx-2" style={{ height:'1px', background:'rgba(255,255,255,0.05)' }}/>
  return (
    <div className="flex items-center gap-2 px-3 pt-5 pb-1">
      <p className="text-[9px] font-bold uppercase tracking-[0.22em] select-none whitespace-nowrap" style={{ color:'rgba(120,136,168,0.45)' }}>{label}</p>
      <div className="flex-1 h-px" style={{ background:'rgba(255,255,255,0.04)' }}/>
    </div>
  )
}

function NavItem({ icon:Icon, label, badge, badgeType, count, active=false, collapsed, onClick, dot, dotColor }) {
  return (
    <button onClick={onClick} title={collapsed ? label : undefined}
      className={`nav-item w-full text-left ${active?'active':''} ${collapsed?'justify-center px-0 py-3':''}`}>
      <div style={{ position:'relative', flexShrink:0 }}>
        <Icon size={15} style={active?{ filter:'drop-shadow(0 0 5px rgba(0,255,136,0.6))', color:'#00FF88' }:{}}/>
        {dot && collapsed && (
          <span style={{ position:'absolute', top:-2, right:-2, width:6, height:6, borderRadius:'50%', background:dotColor??'#ff6060', border:'1.5px solid #070b14', boxShadow:`0 0 5px ${dotColor??'#ff6060'}` }}/>
        )}
      </div>
      {!collapsed && (
        <>
          <span className="flex-1 animate-slide-in">{label}</span>
          {count !== undefined && <Badge count={count} type={badgeType??'red'}/>}
          {badge && count===undefined && <Badge label={badge} type={badgeType??'neon'}/>}
        </>
      )}
    </button>
  )
}

function CollapsibleNavItem({ icon:Icon, label, children, defaultOpen=false, collapsed, forceOpen, badge, badgeType }) {
  const [open, setOpen] = useState(defaultOpen||forceOpen)
  const prev = React.useRef(forceOpen)
  if (forceOpen && !prev.current && !open) setOpen(true)
  prev.current = forceOpen

  if (collapsed) return (
    <button title={label} className="nav-item w-full justify-center px-0 py-3">
      <Icon size={15} className="flex-shrink-0"/>
    </button>
  )

  return (
    <div>
      <button onClick={() => setOpen(o=>!o)} className="nav-item w-full">
        <Icon size={15} className="flex-shrink-0"/>
        <span className="flex-1 text-left">{label}</span>
        {badge && <Badge label={badge} type={badgeType??'default'}/>}
        <ChevronDown size={12} className="flex-shrink-0 transition-transform duration-250"
          style={{ color:'rgba(168,180,208,0.35)', transform:open?'rotate(180deg)':'rotate(0deg)' }}/>
      </button>
      {open && (
        <div className="mt-0.5 space-y-0.5 animate-expand overflow-hidden">{children}</div>
      )}
    </div>
  )
}

function SubNavItem({ icon:Icon, label, active=false, onClick, badge, badgeType, count }) {
  return (
    <button onClick={onClick} className={`sub-nav-item w-full text-left ${active?'active':''}`}>
      {Icon && <Icon size={12} className="flex-shrink-0 opacity-50"/>}
      <span className="flex-1">{label}</span>
      {count !== undefined && <Badge count={count} type={badgeType??'red'}/>}
      {badge && count===undefined && <Badge label={badge} type={badgeType??'default'}/>}
      {active && <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background:'#00FF88', boxShadow:'0 0 6px rgba(0,255,136,0.7)' }}/>}
    </button>
  )
}

function WorkspaceSelector({ collapsed }) {
  if (collapsed) return null
  return (
    <div className="mx-2 mb-2 mt-1">
      <button className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all duration-200"
        style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)' }}
        onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(0,255,136,0.18)' }}
        onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.07)' }}>
        <div className="w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold flex-shrink-0"
          style={{ background:'linear-gradient(135deg,#00FF88,#00b5e8)', color:'#060912' }}>A</div>
        <div className="flex-1 min-w-0 text-left">
          <p className="text-[11.5px] font-semibold text-ink-primary truncate leading-none">Agência Principal</p>
          <p className="text-[9.5px] mt-0.5" style={{ color:'rgba(0,255,136,0.55)' }}>Workspace · Pro Plan</p>
        </div>
        <ChevronDown size={11} style={{ color:'rgba(168,180,208,0.3)', flexShrink:0 }}/>
      </button>
    </div>
  )
}

function UserProfile({ collapsed }) {
  if (collapsed) return null
  return (
    <div className="mx-2 mb-2 p-3 rounded-xl flex items-center gap-3 cursor-pointer transition-all duration-200"
      style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)' }}
      onMouseEnter={e => e.currentTarget.style.borderColor='rgba(0,255,136,0.2)'}
      onMouseLeave={e => e.currentTarget.style.borderColor='rgba(255,255,255,0.07)'}>
      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-bold flex-shrink-0"
        style={{ background:'linear-gradient(135deg,#00FF88,#00b5e8)', color:'#060912' }}>DK</div>
      <div className="flex-1 min-w-0 animate-fade-in">
        <p className="text-[12.5px] font-semibold text-ink-primary truncate">DKW Admin</p>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full" style={{ background:'#00FF88', boxShadow:'0 0 4px rgba(0,255,136,0.8)' }}/>
          <p className="text-[10px]" style={{ color:'rgba(0,255,136,0.6)' }}>Online · Super Admin</p>
        </div>
      </div>
      <Settings size={13} style={{ color:'rgba(168,180,208,0.35)' }} className="flex-shrink-0"/>
    </div>
  )
}

const CRM_PAGES   = ['negocios','central_atividades','ligacoes','contatos']
const TOOLS_PAGES = ['configuracoes','ajuda']
const AUTO_PAGES  = ['automacoes','gatilhos']

export default function Sidebar({ isCollapsed, isMobileOpen, onMobileClose, onNavigate, currentPage }) {
  const collapsed = isCollapsed
  const p = currentPage ?? 'inicio'
  const go = page => { onNavigate?.(page); onMobileClose?.() }

  return (
    <>
      {isMobileOpen && (
        <div className="fixed inset-0 z-30 lg:hidden"
          style={{ background:'rgba(6,9,18,0.8)', backdropFilter:'blur(8px)' }}
          onClick={onMobileClose}/>
      )}

      <aside className={`fixed top-0 left-0 h-full z-40 flex flex-col transition-all duration-300 ease-in-out ${collapsed?'w-[62px]':'w-[240px]'} ${isMobileOpen?'translate-x-0':'-translate-x-full lg:translate-x-0'}`}
        style={{ background:'rgba(6,9,18,0.97)', backdropFilter:'blur(20px)', WebkitBackdropFilter:'blur(20px)', borderRight:'1px solid rgba(255,255,255,0.05)', boxShadow:'4px 0 40px rgba(0,0,0,0.7)', willChange:'width,transform' }}>

        <div className="absolute top-0 left-0 w-full h-px" style={{ background:'linear-gradient(90deg,rgba(0,255,136,0.6) 0%,rgba(0,212,255,0.2) 50%,transparent 80%)' }}/>

        <div className={`flex items-center h-[64px] flex-shrink-0 px-4 ${collapsed?'justify-center':'justify-between'}`}
          style={{ borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
          <SaasLogo collapsed={collapsed}/>
          {isMobileOpen && !collapsed && (
            <button onClick={onMobileClose} className="p-1.5 rounded-lg lg:hidden" style={{ color:'rgba(168,180,208,0.5)' }}>
              <X size={15}/>
            </button>
          )}
        </div>

        {!collapsed && (
          <div style={{ borderBottom:'1px solid rgba(255,255,255,0.05)', paddingBottom:8, paddingTop:8 }}>
            <WorkspaceSelector collapsed={collapsed}/>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto py-1 px-2 space-y-0.5">

          <SectionLabel label="Operação" collapsed={collapsed}/>
          <NavItem icon={LayoutDashboard} label="Início" active={p==='inicio'} collapsed={collapsed} onClick={() => go('inicio')}/>
          <NavItem icon={MessageSquare} label="Conversas" active={p==='conversas'} collapsed={collapsed} onClick={() => go('conversas')} count={8} badgeType="red" dot dotColor="#ff6060"/>
          <NavItem icon={Activity} label="Central de Atividades" active={p==='central_atividades'} collapsed={collapsed} onClick={() => go('central_atividades')} count={5} badgeType="amber" dot dotColor="#ffb547"/>
          <NavItem icon={Phone} label="Ligações" active={p==='ligacoes'} collapsed={collapsed} onClick={() => go('ligacoes')} count={3} badgeType="red"/>

          <SectionLabel label="Comercial" collapsed={collapsed}/>
          <CollapsibleNavItem icon={Briefcase} label="CRM" collapsed={collapsed} defaultOpen forceOpen={CRM_PAGES.includes(p)}>
            <SubNavItem icon={Target} label="Negócios" active={p==='negocios'} onClick={() => go('negocios')}/>
            <SubNavItem icon={Users} label="Contatos" active={p==='contatos'} onClick={() => go('contatos')}/>
          </CollapsibleNavItem>
          <NavItem icon={BarChart2} label="Relatórios" active={p==='relatorios'} collapsed={collapsed} onClick={() => go('relatorios')}/>

          <SectionLabel label="Automação & IA" collapsed={collapsed}/>
          <NavItem icon={Mic2} label="DS Voice" active={p==='dsvoice'} collapsed={collapsed} onClick={() => go('dsvoice')} badge="IA" badgeType="purple"/>
          <NavItem icon={Navigation2} label="DS Track" active={p==='dstrack'} collapsed={collapsed} onClick={() => go('dstrack')} badge="Beta" badgeType="cyan"/>
          <CollapsibleNavItem icon={Zap} label="Automações" collapsed={collapsed} forceOpen={AUTO_PAGES.includes(p)} badge="Pro" badgeType="neon">
            <SubNavItem icon={GitBranch} label="Fluxos" active={p==='automacoes'} onClick={() => go('automacoes')}/>
            <SubNavItem icon={Webhook} label="Gatilhos" active={p==='gatilhos'} onClick={() => go('gatilhos')}/>
          </CollapsibleNavItem>

          <SectionLabel label="Admin" collapsed={collapsed}/>
          <NavItem icon={Handshake} label="Parceiros" active={p==='parceiros'} collapsed={collapsed} onClick={() => go('parceiros')} badge="Novo" badgeType="rose"/>
          <CollapsibleNavItem icon={Wrench} label="Sistema" collapsed={collapsed} forceOpen={TOOLS_PAGES.includes(p)}>
            <SubNavItem icon={Settings} label="Configurações" active={p==='configuracoes'} onClick={() => go('configuracoes')}/>
            <SubNavItem icon={HelpCircle} label="Ajuda & Suporte" active={p==='ajuda'} onClick={() => go('ajuda')}/>
          </CollapsibleNavItem>

          {!collapsed && (
            <div className="mx-0 mt-5 mb-2 p-3.5 rounded-xl animate-fade-in"
              style={{ background:'linear-gradient(135deg,rgba(0,255,136,0.07) 0%,rgba(0,181,232,0.05) 100%)', border:'1px solid rgba(0,255,136,0.14)' }}>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={12} style={{ color:'#00FF88' }}/>
                <span className="text-[11px] font-bold" style={{ color:'#00FF88' }}>Plano Pro Ativo</span>
                <span style={{ fontSize:8, padding:'1px 5px', borderRadius:4, background:'rgba(0,255,136,0.15)', color:'#00FF88', border:'1px solid rgba(0,255,136,0.25)', fontWeight:800, marginLeft:'auto' }}>ATIVO</span>
              </div>
              <div className="mb-2.5">
                <div className="flex justify-between text-[10px] mb-1" style={{ color:'#5a6480' }}>
                  <span>Conversas este mês</span>
                  <span style={{ color:'#00FF88' }}>847 / 2.000</span>
                </div>
                <div className="progress-bar">
                  <div className="h-full rounded-full" style={{ width:'42%', background:'linear-gradient(90deg,#00FF88,#00d4ff)' }}/>
                </div>
              </div>
              <button className="w-full text-[11px] font-bold py-1.5 rounded-lg transition-all duration-200"
                style={{ background:'rgba(0,255,136,0.12)', color:'#00FF88', border:'1px solid rgba(0,255,136,0.22)' }}
                onMouseEnter={e => { e.currentTarget.style.background='rgba(0,255,136,0.22)' }}
                onMouseLeave={e => { e.currentTarget.style.background='rgba(0,255,136,0.12)' }}>
                Upgrade → Enterprise
              </button>
            </div>
          )}
        </nav>

        <div style={{ borderTop:'1px solid rgba(255,255,255,0.05)' }} className="pt-2 pb-2">
          <UserProfile collapsed={collapsed}/>
        </div>
      </aside>
    </>
  )
}
