// ─────────────────────────────────────────────────────────────────
//  Pages/Automacoes.jsx — DKW System · Listagem & Gerenciamento
//
//  Tela principal do módulo de Automações:
//    • Lista de fluxos com status, estatísticas, toggle iOS
//    • Criar nova automação (modal)
//    • Abre o AutomationBuilder para edição
// ─────────────────────────────────────────────────────────────────
import { useState } from 'react'
import { useAutomations, NODE_TYPES } from '../store/automationsStore'
import AutomationBuilder from '../components/Automations/AutomationBuilder'
import {
  Zap, Plus, Play, Pause, Trash2, Edit3,
  MessageSquare, Tag, ShoppingCart, MessageCircle,
  LayoutGrid, BellRing, GitBranch, Timer,
  Activity, Clock, TrendingUp, CheckCircle2,
  AlertCircle, MoreVertical, Search, Filter,
  Sparkles, ChevronRight, X,
} from 'lucide-react'

// ── Mapa de ícones ────────────────────────────────────────────────
const ICON_MAP = {
  MessageSquare, Tag, ShoppingCart,
  MessageCircle, Kanban: LayoutGrid, BellRing,
  GitBranch, Timer, Zap,
}

// ── Cores por categoria ───────────────────────────────────────────
const CAT_COLOR = { trigger: '#00FF88', action: '#00d4ff', logic: '#ff9f43' }

// ── iOS Toggle ────────────────────────────────────────────────────
function IOSToggle({ value, onChange }) {
  return (
    <div
      onClick={(e) => { e.stopPropagation(); onChange() }}
      style={{
        width: 48, height: 26, borderRadius: 13,
        background: value
          ? 'linear-gradient(135deg, #00FF88, #00cc6a)'
          : 'rgba(255,255,255,0.08)',
        border: `1px solid ${value ? 'rgba(0,255,136,0.4)' : 'rgba(255,255,255,0.1)'}`,
        position: 'relative', cursor: 'pointer',
        transition: 'all 0.28s cubic-bezier(0.34, 1.56, 0.64, 1)',
        boxShadow: value ? '0 0 18px rgba(0,255,136,0.45)' : 'none',
        flexShrink: 0,
      }}
    >
      <div style={{
        position: 'absolute',
        top: 3,
        left: value ? 24 : 3,
        width: 18, height: 18,
        borderRadius: '50%',
        background: value ? '#060912' : 'rgba(255,255,255,0.45)',
        transition: 'left 0.28s cubic-bezier(0.34, 1.56, 0.64, 1)',
        boxShadow: '0 2px 6px rgba(0,0,0,0.5)',
      }} />
    </div>
  )
}

// ── Modal de nova automação ───────────────────────────────────────
function NewAutomationModal({ onClose, onCreate }) {
  const [name, setName]   = useState('')
  const [desc, setDesc]   = useState('')
  const [error, setError] = useState('')

  const handleCreate = () => {
    if (!name.trim()) { setError('O nome é obrigatório.'); return }
    onCreate({ name: name.trim(), description: desc.trim() })
    onClose()
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(6,9,18,0.85)',
        backdropFilter: 'blur(12px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: 440,
          background: 'rgba(12,17,32,0.98)',
          border: '1px solid rgba(0,255,136,0.2)',
          borderRadius: 20,
          padding: 28,
          boxShadow: '0 0 60px rgba(0,255,136,0.1), 0 24px 80px rgba(0,0,0,0.8)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 12,
              background: 'rgba(0,255,136,0.1)',
              border: '1px solid rgba(0,255,136,0.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 14px rgba(0,255,136,0.2)',
            }}>
              <Zap size={17} style={{ color: '#00FF88' }} />
            </div>
            <div>
              <p style={{ fontSize: 16, fontWeight: 700, color: '#e2e8f8' }}>Nova Automação</p>
              <p style={{ fontSize: 11, color: '#5a6480' }}>Configure o fluxo no builder visual</p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 28, height: 28, borderRadius: 8,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: '#5a6480',
            }}
          >
            <X size={14} />
          </button>
        </div>

        {/* Fields */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#7888a8', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Nome do Fluxo *
            </label>
            <input
              autoFocus
              type="text"
              value={name}
              onChange={e => { setName(e.target.value); setError('') }}
              placeholder="Ex: Boas-vindas ao lead"
              style={{
                width: '100%', borderRadius: 10,
                background: 'rgba(255,255,255,0.04)',
                border: `1px solid ${error ? 'rgba(255,80,80,0.4)' : 'rgba(255,255,255,0.08)'}`,
                padding: '11px 14px',
                fontSize: 13.5, color: '#e2e8f8',
                outline: 'none',
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                transition: 'border-color 0.2s',
              }}
              onFocus={e => { e.target.style.borderColor = 'rgba(0,255,136,0.35)' }}
              onBlur={e => { e.target.style.borderColor = error ? 'rgba(255,80,80,0.4)' : 'rgba(255,255,255,0.08)' }}
              onKeyDown={e => e.key === 'Enter' && handleCreate()}
            />
            {error && <p style={{ fontSize: 11, color: '#ff6060', marginTop: 5 }}>{error}</p>}
          </div>

          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#7888a8', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Descrição (opcional)
            </label>
            <textarea
              value={desc}
              onChange={e => setDesc(e.target.value)}
              placeholder="Descreva o objetivo deste fluxo..."
              rows={3}
              style={{
                width: '100%', borderRadius: 10,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                padding: '11px 14px',
                fontSize: 13.5, color: '#c8d4ec',
                outline: 'none', resize: 'none',
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                lineHeight: 1.5,
              }}
              onFocus={e => { e.target.style.borderColor = 'rgba(0,255,136,0.35)' }}
              onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)' }}
            />
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1, padding: '11px',
              borderRadius: 10,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#7888a8', fontSize: 13, fontWeight: 500,
              cursor: 'pointer', transition: 'all 0.18s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.07)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)' }}
          >
            Cancelar
          </button>
          <button
            onClick={handleCreate}
            style={{
              flex: 1, padding: '11px',
              borderRadius: 10,
              background: 'linear-gradient(135deg, rgba(0,255,136,0.2), rgba(0,181,232,0.15))',
              border: '1px solid rgba(0,255,136,0.3)',
              color: '#00FF88', fontSize: 13, fontWeight: 700,
              cursor: 'pointer', transition: 'all 0.18s',
              boxShadow: '0 0 14px rgba(0,255,136,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
            }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 0 24px rgba(0,255,136,0.3)' }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 0 14px rgba(0,255,136,0.15)' }}
          >
            <Edit3 size={13} />
            Criar e Editar
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Cartão de automação ───────────────────────────────────────────
function AutomationCard({ automation, onToggle, onDelete, onEdit }) {
  const [menuOpen, setMenuOpen] = useState(false)

  // Node type preview
  const nodeTypes = automation.nodes.slice(0, 4).map(n => NODE_TYPES[n.type]).filter(Boolean)

  const activeNodes  = automation.nodes.filter(n => NODE_TYPES[n.type]?.category === 'action').length
  const triggerNodes = automation.nodes.filter(n => NODE_TYPES[n.type]?.category === 'trigger').length

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, rgba(12,17,32,0.97) 0%, rgba(15,21,37,0.95) 100%)',
        border: `1px solid ${automation.active ? 'rgba(0,255,136,0.2)' : 'rgba(255,255,255,0.07)'}`,
        borderRadius: 18,
        padding: '20px 22px',
        transition: 'all 0.25s',
        position: 'relative',
        backdropFilter: 'blur(20px)',
        boxShadow: automation.active
          ? '0 0 0 1px rgba(0,255,136,0.08), 0 8px 32px rgba(0,0,0,0.5)'
          : '0 4px 24px rgba(0,0,0,0.5)',
        cursor: 'pointer',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = automation.active ? 'rgba(0,255,136,0.35)' : 'rgba(255,255,255,0.14)'
        e.currentTarget.style.transform = 'translateY(-2px)'
        e.currentTarget.style.boxShadow = automation.active
          ? '0 0 0 1px rgba(0,255,136,0.12), 0 16px 48px rgba(0,0,0,0.6)'
          : '0 12px 40px rgba(0,0,0,0.6)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = automation.active ? 'rgba(0,255,136,0.2)' : 'rgba(255,255,255,0.07)'
        e.currentTarget.style.transform = 'none'
        e.currentTarget.style.boxShadow = automation.active
          ? '0 0 0 1px rgba(0,255,136,0.08), 0 8px 32px rgba(0,0,0,0.5)'
          : '0 4px 24px rgba(0,0,0,0.5)'
      }}
      onClick={() => onEdit(automation.id)}
    >
      {/* Top accent line for active */}
      {automation.active && (
        <div style={{
          position: 'absolute', top: 0, left: 20, right: 20, height: 1,
          background: 'linear-gradient(90deg, transparent, rgba(0,255,136,0.6), transparent)',
          borderRadius: '0 0 4px 4px',
        }} />
      )}

      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 16 }}>
        {/* Icon */}
        <div style={{
          width: 42, height: 42, borderRadius: 13,
          background: automation.active ? 'rgba(0,255,136,0.1)' : 'rgba(255,255,255,0.05)',
          border: `1px solid ${automation.active ? 'rgba(0,255,136,0.25)' : 'rgba(255,255,255,0.08)'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
          boxShadow: automation.active ? '0 0 14px rgba(0,255,136,0.2)' : 'none',
          transition: 'all 0.25s',
        }}>
          <Zap size={18} style={{ color: automation.active ? '#00FF88' : '#3e4a60' }} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
            <p style={{ fontSize: 14.5, fontWeight: 700, color: '#e2e8f8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {automation.name}
            </p>
            {automation.active && (
              <span style={{
                fontSize: 9, fontWeight: 700, letterSpacing: '0.1em',
                padding: '2px 7px', borderRadius: 6,
                background: 'rgba(0,255,136,0.12)',
                border: '1px solid rgba(0,255,136,0.25)',
                color: '#00FF88', textTransform: 'uppercase',
                whiteSpace: 'nowrap',
              }}>
                ● ATIVO
              </span>
            )}
          </div>
          <p style={{ fontSize: 12, color: '#5a6480', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {automation.description || 'Sem descrição'}
          </p>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }} onClick={e => e.stopPropagation()}>
          <IOSToggle value={automation.active} onChange={() => onToggle(automation.id)} />

          <div style={{ position: 'relative' }}>
            <button
              onClick={(e) => { e.stopPropagation(); setMenuOpen(m => !m) }}
              style={{
                width: 30, height: 30, borderRadius: 8,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: '#5a6480', transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.color = '#c8d4ec' }}
              onMouseLeave={e => { e.currentTarget.style.color = '#5a6480' }}
            >
              <MoreVertical size={13} />
            </button>

            {menuOpen && (
              <div
                style={{
                  position: 'absolute', right: 0, top: 36, zIndex: 50,
                  background: 'rgba(12,17,32,0.98)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 12,
                  padding: '6px',
                  minWidth: 160,
                  boxShadow: '0 16px 48px rgba(0,0,0,0.7)',
                }}
              >
                <MenuOption icon={Edit3} label="Editar Fluxo" onClick={() => { setMenuOpen(false); onEdit(automation.id) }} />
                <MenuOption
                  icon={automation.active ? Pause : Play}
                  label={automation.active ? 'Desativar' : 'Ativar'}
                  onClick={() => { setMenuOpen(false); onToggle(automation.id) }}
                />
                <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', margin: '4px 0' }} />
                <MenuOption icon={Trash2} label="Excluir" danger onClick={() => { setMenuOpen(false); onDelete(automation.id) }} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Node type preview */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        {nodeTypes.map((nt, i) => {
          const Icon = ICON_MAP[nt.icon] ?? Zap
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '4px 8px', borderRadius: 7,
                background: `${nt.color}12`,
                border: `1px solid ${nt.color}28`,
              }}>
                <Icon size={11} style={{ color: nt.color }} />
                <span style={{ fontSize: 10.5, color: nt.color, fontWeight: 500 }}>{nt.label}</span>
              </div>
              {i < nodeTypes.length - 1 && (
                <ChevronRight size={10} style={{ color: '#2a3448' }} />
              )}
            </div>
          )
        })}
        {automation.nodes.length > 4 && (
          <span style={{ fontSize: 10.5, color: '#3e4a60' }}>+{automation.nodes.length - 4} mais</span>
        )}
      </div>

      {/* Stats row */}
      <div style={{
        display: 'flex', gap: 16,
        padding: '12px 0 0',
        borderTop: '1px solid rgba(255,255,255,0.05)',
      }}>
        <Stat icon={Activity}    label="Execuções" value={automation.runs?.toLocaleString('pt-BR') ?? '0'} color="#00FF88" />
        <Stat icon={LayoutGrid}  label="Blocos"    value={automation.nodes.length} color="#00d4ff" />
        <Stat icon={GitBranch}   label="Conexões"  value={automation.edges.length} color="#ff9f43" />
        <Stat icon={Clock}       label="Criado em" value={new Date(automation.createdAt).toLocaleDateString('pt-BR')} color="#7888a8" />
      </div>
    </div>
  )
}

function Stat({ icon: Icon, label, value, color }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1 }}>
      <Icon size={12} style={{ color, opacity: 0.7, flexShrink: 0 }} />
      <div>
        <p style={{ fontSize: 12.5, fontWeight: 600, color: '#c8d4ec', lineHeight: 1.2 }}>{value}</p>
        <p style={{ fontSize: 10, color: '#3e4a60' }}>{label}</p>
      </div>
    </div>
  )
}

function MenuOption({ icon: Icon, label, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        width: '100%', padding: '8px 10px', borderRadius: 8,
        background: 'transparent', border: 'none',
        color: danger ? '#ff6060' : '#7888a8',
        fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
        transition: 'all 0.15s',
        textAlign: 'left',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = danger ? 'rgba(255,80,80,0.08)' : 'rgba(255,255,255,0.05)'
        e.currentTarget.style.color = danger ? '#ff8080' : '#c8d4ec'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'transparent'
        e.currentTarget.style.color = danger ? '#ff6060' : '#7888a8'
      }}
    >
      <Icon size={13} />
      {label}
    </button>
  )
}

// ── Main Page ─────────────────────────────────────────────────────
export default function Automacoes() {
  const { automations, addAutomation, toggleAutomation, deleteAutomation } = useAutomations()

  const [builderOpen, setBuilderOpen]   = useState(false)
  const [editingId, setEditingId]       = useState(null)
  const [showNewModal, setShowNewModal] = useState(false)
  const [search, setSearch]             = useState('')
  const [filterActive, setFilterActive] = useState('all') // 'all' | 'active' | 'inactive'

  // Open builder
  const openBuilder = (id) => { setEditingId(id); setBuilderOpen(true) }

  // Create new automation
  const handleCreate = ({ name, description }) => {
    const id = `auto_${Date.now()}`
    addAutomation({
      id,
      name,
      description,
      active: false,
      createdAt: new Date().toISOString().split('T')[0],
      runs: 0,
      nodes: [],
      edges: [],
    })
    openBuilder(id)
  }

  // Filter
  const filtered = automations.filter(a => {
    const matchSearch = a.name.toLowerCase().includes(search.toLowerCase()) ||
      (a.description ?? '').toLowerCase().includes(search.toLowerCase())
    const matchFilter =
      filterActive === 'all'      ? true :
      filterActive === 'active'   ? a.active :
      !a.active
    return matchSearch && matchFilter
  })

  // Stats
  const totalActive   = automations.filter(a => a.active).length
  const totalRuns     = automations.reduce((s, a) => s + (a.runs ?? 0), 0)
  const totalNodes    = automations.reduce((s, a) => s + a.nodes.length, 0)

  // ── Builder view ────────────────────────────────────────────
  if (builderOpen && editingId) {
    return (
      <div style={{
        position: 'fixed', inset: 0, zIndex: 150,
        background: '#070b14',
        /* remove the default padding from Layout */
      }}>
        <AutomationBuilder
          automationId={editingId}
          onBack={() => { setBuilderOpen(false); setEditingId(null) }}
        />
      </div>
    )
  }

  // ── List view ───────────────────────────────────────────────
  return (
    <div>
      {/* ── Page header ── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 12,
              background: 'rgba(0,255,136,0.1)',
              border: '1px solid rgba(0,255,136,0.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 16px rgba(0,255,136,0.2)',
            }}>
              <Zap size={17} style={{ color: '#00FF88' }} />
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 800, color: '#e2e8f8', fontFamily: 'Outfit, sans-serif', letterSpacing: '-0.02em' }}>
              Automações
            </h1>
          </div>
          <p style={{ fontSize: 13, color: '#5a6480', paddingLeft: 46 }}>
            Crie e gerencie fluxos de automação visuais
          </p>
        </div>

        <button
          onClick={() => setShowNewModal(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 18px', borderRadius: 12,
            background: 'linear-gradient(135deg, rgba(0,255,136,0.18), rgba(0,181,232,0.12))',
            border: '1px solid rgba(0,255,136,0.3)',
            color: '#00FF88', fontSize: 13.5, fontWeight: 700,
            cursor: 'pointer', transition: 'all 0.2s',
            boxShadow: '0 0 20px rgba(0,255,136,0.15)',
          }}
          onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 0 30px rgba(0,255,136,0.3)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
          onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 0 20px rgba(0,255,136,0.15)'; e.currentTarget.style.transform = 'none' }}
        >
          <Plus size={16} />
          Nova Automação
        </button>
      </div>

      {/* ── Stats ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        <StatCard icon={Zap}          label="Total de Fluxos"   value={automations.length}                        color="#00FF88" />
        <StatCard icon={CheckCircle2} label="Fluxos Ativos"     value={totalActive}                               color="#00d4ff" />
        <StatCard icon={TrendingUp}   label="Total Execuções"   value={totalRuns.toLocaleString('pt-BR')}         color="#ff9f43" />
        <StatCard icon={GitBranch}    label="Blocos no Sistema" value={totalNodes}                                color="#b47aff" />
      </div>

      {/* ── Search & filter ── */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center' }}>
        <div style={{
          flex: 1, display: 'flex', alignItems: 'center', gap: 10,
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 12, padding: '0 14px',
          transition: 'border-color 0.2s',
        }}
          onFocusCapture={e => { e.currentTarget.style.borderColor = 'rgba(0,255,136,0.3)' }}
          onBlurCapture={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)' }}
        >
          <Search size={14} style={{ color: '#5a6480', flexShrink: 0 }} />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar automação..."
            style={{
              flex: 1, background: 'none', border: 'none', outline: 'none',
              fontSize: 13, color: '#c8d4ec', padding: '10px 0',
              fontFamily: 'Plus Jakarta Sans, sans-serif',
            }}
          />
        </div>

        {/* Filter tabs */}
        {['all', 'active', 'inactive'].map(f => (
          <button
            key={f}
            onClick={() => setFilterActive(f)}
            style={{
              padding: '9px 16px', borderRadius: 10, fontSize: 12.5, fontWeight: 600,
              cursor: 'pointer', transition: 'all 0.18s',
              background: filterActive === f ? 'rgba(0,255,136,0.12)' : 'rgba(255,255,255,0.04)',
              border: `1px solid ${filterActive === f ? 'rgba(0,255,136,0.25)' : 'rgba(255,255,255,0.08)'}`,
              color: filterActive === f ? '#00FF88' : '#7888a8',
            }}
          >
            {f === 'all' ? 'Todos' : f === 'active' ? '● Ativos' : '○ Inativos'}
          </button>
        ))}
      </div>

      {/* ── Automation list ── */}
      {filtered.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px 20px',
          background: 'rgba(255,255,255,0.02)',
          border: '1px dashed rgba(255,255,255,0.08)',
          borderRadius: 20,
        }}>
          <div style={{
            width: 60, height: 60, borderRadius: 18, margin: '0 auto 16px',
            background: 'rgba(0,255,136,0.06)',
            border: '1px solid rgba(0,255,136,0.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Zap size={24} style={{ color: 'rgba(0,255,136,0.3)' }} />
          </div>
          <p style={{ fontSize: 15, fontWeight: 600, color: '#3e4a60', marginBottom: 6 }}>
            {search ? 'Nenhuma automação encontrada' : 'Nenhuma automação criada'}
          </p>
          <p style={{ fontSize: 12.5, color: '#2a3448' }}>
            {search ? 'Tente outro termo de busca.' : 'Clique em "Nova Automação" para começar.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(480px, 1fr))', gap: 16 }}>
          {filtered.map(automation => (
            <AutomationCard
              key={automation.id}
              automation={automation}
              onToggle={toggleAutomation}
              onDelete={deleteAutomation}
              onEdit={openBuilder}
            />
          ))}
        </div>
      )}

      {/* ── New modal ── */}
      {showNewModal && (
        <NewAutomationModal
          onClose={() => setShowNewModal(false)}
          onCreate={handleCreate}
        />
      )}
    </div>
  )
}

// ── Stat card ─────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div style={{
      background: 'rgba(12,17,32,0.95)',
      border: `1px solid rgba(255,255,255,0.07)`,
      borderRadius: 16,
      padding: '18px 20px',
      display: 'flex', alignItems: 'center', gap: 14,
      transition: 'all 0.2s',
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = `${color}30` }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)' }}
    >
      <div style={{
        width: 40, height: 40, borderRadius: 12,
        background: `${color}12`, border: `1px solid ${color}28`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
        boxShadow: `0 0 12px ${color}20`,
      }}>
        <Icon size={16} style={{ color }} />
      </div>
      <div>
        <p style={{ fontSize: 20, fontWeight: 800, color: '#e2e8f8', fontFamily: 'Outfit, sans-serif', lineHeight: 1.1 }}>{value}</p>
        <p style={{ fontSize: 11, color: '#5a6480', marginTop: 2 }}>{label}</p>
      </div>
    </div>
  )
}
