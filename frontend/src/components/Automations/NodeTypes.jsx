// ─────────────────────────────────────────────────────────────────
//  NodeTypes.jsx — DKW System · Blocos Customizados do Canvas
//  Design: Glassmorphism + Neon Borders + Glow Handles
// ─────────────────────────────────────────────────────────────────
import {
  MessageSquare, Tag, ShoppingCart,
  MessageCircle, LayoutGrid, BellRing,
  GitBranch, Timer, Trash2, Settings2,
  Zap, Play, ArrowRight,
} from 'lucide-react'

// ── Mapeamento de ícones ──────────────────────────────────────────
const ICON_MAP = {
  MessageSquare, Tag, ShoppingCart,
  MessageCircle, Kanban: LayoutGrid, BellRing,
  GitBranch, Timer,
}

// ── Paleta de categorias ──────────────────────────────────────────
export const CATEGORY_META = {
  trigger: { label: 'Gatilho', color: '#00FF88', bg: 'rgba(0,255,136,0.08)', border: 'rgba(0,255,136,0.25)', badge: 'rgba(0,255,136,0.15)' },
  action:  { label: 'Ação',    color: '#00d4ff', bg: 'rgba(0,212,255,0.08)', border: 'rgba(0,212,255,0.25)', badge: 'rgba(0,212,255,0.15)' },
  logic:   { label: 'Lógica',  color: '#ff9f43', bg: 'rgba(255,159,67,0.08)', border: 'rgba(255,159,67,0.25)', badge: 'rgba(255,159,67,0.15)' },
}

// ── Handle de conexão ─────────────────────────────────────────────
export function ConnectionHandle({ side = 'right', color, onStartConnect, nodeId, isConnecting, onCompleteConnect }) {
  const posStyle = side === 'right'
    ? { right: -9, top: '50%', transform: 'translateY(-50%)', cursor: 'crosshair' }
    : { left: -9, top: '50%', transform: 'translateY(-50%)', cursor: 'pointer' }

  if (side === 'left') {
    return (
      <div
        style={{
          position: 'absolute',
          ...posStyle,
          width: 18, height: 18,
          borderRadius: '50%',
          background: 'rgba(15,21,37,0.95)',
          border: `2px solid ${color}`,
          boxShadow: `0 0 8px ${color}88`,
          zIndex: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.2s',
        }}
        onMouseDown={(e) => {
          e.stopPropagation()
          onCompleteConnect?.(nodeId)
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-50%) scale(1.3)' }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(-50%) scale(1)' }}
      >
        <div style={{ width: 7, height: 7, borderRadius: '50%', background: color }} />
      </div>
    )
  }

  return (
    <div
      style={{
        position: 'absolute',
        ...posStyle,
        width: 18, height: 18,
        borderRadius: '50%',
        background: 'rgba(15,21,37,0.95)',
        border: `2px solid ${color}`,
        boxShadow: `0 0 8px ${color}88`,
        zIndex: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 0.2s',
      }}
      onMouseDown={(e) => {
        e.stopPropagation()
        onStartConnect?.(nodeId)
      }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-50%) scale(1.3)'; e.currentTarget.style.boxShadow = `0 0 16px ${color}` }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(-50%) scale(1)'; e.currentTarget.style.boxShadow = `0 0 8px ${color}88` }}
    >
      <div style={{ width: 7, height: 7, borderRadius: '50%', background: color }} />
    </div>
  )
}

// ── Bloco principal ───────────────────────────────────────────────
export function AutomationNode({
  node,
  typeMeta,
  isSelected,
  onSelect,
  onDragStart,
  onDelete,
  onStartConnect,
  onCompleteConnect,
  isConnecting,
  isConnectingSource,
}) {
  const IconComponent = ICON_MAP[typeMeta.icon] ?? Zap
  const cat = CATEGORY_META[typeMeta.category]
  const isFirst = typeMeta.category === 'trigger'

  return (
    <div
      style={{
        position: 'absolute',
        left: node.x,
        top: node.y,
        width: 200,
        userSelect: 'none',
        zIndex: isSelected ? 20 : 10,
        filter: isConnecting && !isConnectingSource ? 'brightness(0.7)' : 'none',
        transition: 'filter 0.2s',
      }}
      onMouseDown={(e) => {
        e.stopPropagation()
        if (e.target.closest('[data-handle]')) return
        onDragStart?.(e, node.id)
        onSelect?.(node.id)
      }}
    >
      {/* Main card */}
      <div
        style={{
          background: `linear-gradient(135deg, rgba(12,17,32,0.97) 0%, rgba(15,21,37,0.95) 100%)`,
          border: `1px solid ${isSelected ? typeMeta.color : cat.border}`,
          borderRadius: 16,
          padding: '14px 16px',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow: isSelected
            ? `0 0 0 2px ${typeMeta.color}33, 0 0 28px ${typeMeta.glow}, 0 8px 32px rgba(0,0,0,0.7)`
            : `0 4px 24px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)`,
          cursor: 'grab',
          transition: 'border-color 0.2s, box-shadow 0.2s',
          position: 'relative',
        }}
      >
        {/* Top accent line */}
        <div style={{
          position: 'absolute', top: 0, left: 16, right: 16, height: 1,
          background: `linear-gradient(90deg, transparent, ${typeMeta.color}66, transparent)`,
          borderRadius: '0 0 4px 4px',
        }} />

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          {/* Icon */}
          <div style={{
            width: 36, height: 36,
            borderRadius: 10,
            background: cat.bg,
            border: `1px solid ${cat.border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
            boxShadow: `0 0 12px ${typeMeta.glow}`,
          }}>
            <IconComponent size={16} style={{ color: typeMeta.color }} />
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Category badge */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              background: cat.badge,
              border: `1px solid ${cat.border}`,
              borderRadius: 6,
              padding: '1px 6px',
              marginBottom: 3,
            }}>
              <div style={{ width: 4, height: 4, borderRadius: '50%', background: typeMeta.color, boxShadow: `0 0 4px ${typeMeta.color}` }} />
              <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', color: typeMeta.color, textTransform: 'uppercase' }}>
                {cat.label}
              </span>
            </div>

            {/* Name */}
            <p style={{ fontSize: 12.5, fontWeight: 600, color: '#e2e8f8', lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {typeMeta.label}
            </p>
          </div>
        </div>

        {/* Config preview */}
        {node.config && Object.keys(node.config).length > 0 && (
          <div style={{
            background: 'rgba(255,255,255,0.035)',
            borderRadius: 8,
            padding: '6px 10px',
            border: '1px solid rgba(255,255,255,0.06)',
          }}>
            {node.config.message && (
              <p style={{ fontSize: 11, color: '#7888a8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                "{node.config.message.substring(0, 30)}{node.config.message.length > 30 ? '…' : ''}"
              </p>
            )}
            {node.config.tag && (
              <p style={{ fontSize: 11, color: '#7888a8' }}>Tag: <span style={{ color: typeMeta.color }}>{node.config.tag}</span></p>
            )}
            {(node.config.days !== undefined || node.config.hours !== undefined) && (
              <p style={{ fontSize: 11, color: '#7888a8' }}>
                {node.config.days}d {node.config.hours}h
              </p>
            )}
            {node.config.column && (
              <p style={{ fontSize: 11, color: '#7888a8' }}>→ <span style={{ color: typeMeta.color }}>{node.config.column}</span></p>
            )}
          </div>
        )}

        {/* Action buttons (visible on hover) */}
        {isSelected && (
          <div style={{
            position: 'absolute', top: -12, right: 8,
            display: 'flex', gap: 4, zIndex: 30,
          }}>
            <button
              data-handle="true"
              onMouseDown={(e) => { e.stopPropagation(); onDelete?.(node.id) }}
              style={{
                width: 24, height: 24, borderRadius: 8,
                background: 'rgba(255,80,80,0.15)',
                border: '1px solid rgba(255,80,80,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: '#ff6060',
              }}
            >
              <Trash2 size={11} />
            </button>
          </div>
        )}
      </div>

      {/* LEFT handle (input) — não aparece no primeiro nó */}
      {!isFirst && (
        <ConnectionHandle
          side="left"
          color={typeMeta.color}
          nodeId={node.id}
          onCompleteConnect={onCompleteConnect}
          isConnecting={isConnecting}
        />
      )}

      {/* RIGHT handle (output) */}
      <ConnectionHandle
        side="right"
        color={typeMeta.color}
        nodeId={node.id}
        onStartConnect={onStartConnect}
        isConnecting={isConnecting}
        isConnectingSource={isConnectingSource}
      />
    </div>
  )
}

// ── Componente de conexão SVG (Bezier) ────────────────────────────
export function EdgePath({ sourceX, sourceY, targetX, targetY, color = '#00FF88', isTemp = false, onClick, edgeId }) {
  const dx = Math.max(60, Math.abs(targetX - sourceX) * 0.5)
  const path = `M ${sourceX},${sourceY} C ${sourceX + dx},${sourceY} ${targetX - dx},${targetY} ${targetX},${targetY}`

  return (
    <g style={{ cursor: isTemp ? 'none' : 'pointer' }} onClick={!isTemp ? (e) => { e.stopPropagation(); onClick?.(edgeId) } : undefined}>
      {/* Glow layer */}
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={isTemp ? 2 : 3}
        strokeOpacity={0.15}
        strokeLinecap="round"
        filter="blur(4px)"
      />
      {/* Main stroke */}
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={isTemp ? 1.5 : 2}
        strokeOpacity={isTemp ? 0.5 : 0.75}
        strokeLinecap="round"
        strokeDasharray={isTemp ? '6 4' : 'none'}
      />
      {/* Arrow at target */}
      {!isTemp && (
        <polygon
          points={`${targetX},${targetY} ${targetX - 8},${targetY - 4} ${targetX - 8},${targetY + 4}`}
          fill={color}
          fillOpacity={0.8}
        />
      )}
      {/* Animated particle */}
      {!isTemp && (
        <circle r={3} fill={color} fillOpacity={0.9}>
          <animateMotion dur="2s" repeatCount="indefinite" path={path} />
        </circle>
      )}
      {/* Invisible click target */}
      {!isTemp && (
        <path d={path} fill="none" stroke="transparent" strokeWidth={16} />
      )}
    </g>
  )
}

// ── Paleta de blocos (sidebar esquerda do builder) ────────────────
export function BlockPalette({ onDragBlockStart }) {
  const groups = [
    {
      key: 'trigger',
      items: [
        { type: 'nova_mensagem',    label: 'Nova Mensagem',     icon: MessageSquare },
        { type: 'tag_aplicada',     label: 'Tag Aplicada',      icon: Tag },
        { type: 'compra_realizada', label: 'Compra Realizada',  icon: ShoppingCart },
      ],
    },
    {
      key: 'action',
      items: [
        { type: 'enviar_whatsapp',  label: 'Enviar WhatsApp',   icon: MessageCircle },
        { type: 'mover_crm',        label: 'Mover Card CRM',    icon: LayoutGrid },
        { type: 'notificar_equipe', label: 'Notificar Equipe',  icon: BellRing },
      ],
    },
    {
      key: 'logic',
      items: [
        { type: 'condicao',         label: 'Condição Se/Então', icon: GitBranch },
        { type: 'aguardar',         label: 'Aguardar Tempo',    icon: Timer },
      ],
    },
  ]

  return (
    <div style={{
      width: 210,
      flexShrink: 0,
      background: 'rgba(7,11,20,0.95)',
      borderRight: '1px solid rgba(255,255,255,0.07)',
      display: 'flex',
      flexDirection: 'column',
      overflowY: 'auto',
      padding: '16px 10px',
      gap: 4,
    }}>
      <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.16em', color: 'rgba(0,255,136,0.5)', textTransform: 'uppercase', marginBottom: 8, padding: '0 6px' }}>
        Blocos
      </p>

      {groups.map(group => {
        const cat = CATEGORY_META[group.key]
        return (
          <div key={group.key} style={{ marginBottom: 12 }}>
            {/* Group header */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '5px 6px', marginBottom: 4,
            }}>
              <div style={{ width: 3, height: 3, borderRadius: '50%', background: cat.color, boxShadow: `0 0 4px ${cat.color}` }} />
              <span style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: '0.12em', color: cat.color, textTransform: 'uppercase' }}>
                {cat.label}s
              </span>
            </div>

            {/* Items */}
            {group.items.map(item => {
              const Icon = item.icon
              return (
                <div
                  key={item.type}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('blockType', item.type)
                    onDragBlockStart?.(item.type)
                  }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '9px 10px',
                    borderRadius: 10,
                    background: cat.bg,
                    border: `1px solid ${cat.border}`,
                    cursor: 'grab',
                    marginBottom: 5,
                    transition: 'all 0.18s',
                    userSelect: 'none',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = cat.badge
                    e.currentTarget.style.borderColor = cat.color
                    e.currentTarget.style.boxShadow = `0 0 12px ${cat.color}33`
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = cat.bg
                    e.currentTarget.style.borderColor = cat.border
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  <div style={{
                    width: 28, height: 28, borderRadius: 8,
                    background: 'rgba(0,0,0,0.3)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    <Icon size={13} style={{ color: cat.color }} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 500, color: '#c8d4ec' }}>{item.label}</span>
                </div>
              )
            })}
          </div>
        )
      })}

      {/* Hint */}
      <div style={{
        marginTop: 'auto',
        padding: '10px',
        borderRadius: 10,
        background: 'rgba(0,255,136,0.04)',
        border: '1px solid rgba(0,255,136,0.1)',
      }}>
        <p style={{ fontSize: 10.5, color: '#5a6480', lineHeight: 1.5 }}>
          🖱️ Arraste blocos para o canvas. Conecte os handles laterais para criar o fluxo.
        </p>
      </div>
    </div>
  )
}

// ── Painel de configuração do nó selecionado ──────────────────────
export function NodeConfigPanel({ node, typeMeta, onClose, onUpdateConfig, onDelete }) {
  if (!node || !typeMeta) return null
  const cat = CATEGORY_META[typeMeta.category]
  const IconComponent = ICON_MAP[typeMeta.icon] ?? Zap

  const update = (key, value) => {
    onUpdateConfig?.({ ...node.config, [key]: value })
  }

  return (
    <div style={{
      width: 268,
      flexShrink: 0,
      background: 'rgba(7,11,20,0.97)',
      borderLeft: '1px solid rgba(255,255,255,0.07)',
      display: 'flex',
      flexDirection: 'column',
      overflowY: 'auto',
    }}>
      {/* Panel header */}
      <div style={{
        padding: '16px 18px',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: cat.bg, border: `1px solid ${cat.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, boxShadow: `0 0 12px ${typeMeta.glow}`,
        }}>
          <IconComponent size={16} style={{ color: typeMeta.color }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', color: typeMeta.color, textTransform: 'uppercase', marginBottom: 2 }}>
            {cat.label}
          </p>
          <p style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f8' }}>{typeMeta.label}</p>
        </div>
        <button
          onClick={onClose}
          style={{
            width: 26, height: 26, borderRadius: 8,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: '#5a6480', fontSize: 14,
          }}
          onMouseEnter={e => { e.currentTarget.style.color = '#c8d4ec' }}
          onMouseLeave={e => { e.currentTarget.style.color = '#5a6480' }}
        >
          ✕
        </button>
      </div>

      {/* Config fields */}
      <div style={{ padding: '18px', flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>

        {/* Message field */}
        {(node.type === 'enviar_whatsapp' || node.type === 'notificar_equipe') && (
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#7888a8', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {node.type === 'enviar_whatsapp' ? 'Mensagem WhatsApp' : 'Mensagem da Notificação'}
            </label>
            <textarea
              value={node.config?.message ?? ''}
              onChange={e => update('message', e.target.value)}
              rows={4}
              placeholder="Digite a mensagem..."
              style={{
                width: '100%', borderRadius: 10,
                background: 'rgba(255,255,255,0.04)',
                border: `1px solid ${node.config?.message ? cat.border : 'rgba(255,255,255,0.08)'}`,
                padding: '10px 12px',
                fontSize: 12.5, color: '#c8d4ec',
                outline: 'none', resize: 'vertical',
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                lineHeight: 1.5,
                transition: 'border-color 0.2s',
              }}
              onFocus={e => { e.target.style.borderColor = typeMeta.color }}
              onBlur={e => { e.target.style.borderColor = node.config?.message ? cat.border : 'rgba(255,255,255,0.08)' }}
            />
            {node.type === 'enviar_whatsapp' && (
              <p style={{ fontSize: 10.5, color: '#3e4a60', marginTop: 5 }}>
                Use {'{{nome}}'}, {'{{empresa}}'} como variáveis.
              </p>
            )}
          </div>
        )}

        {/* Tag field */}
        {node.type === 'tag_aplicada' && (
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#7888a8', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Tag Gatilho</label>
            <select
              value={node.config?.tag ?? ''}
              onChange={e => update('tag', e.target.value)}
              style={{
                width: '100%', borderRadius: 10,
                background: 'rgba(12,17,32,0.95)',
                border: `1px solid ${node.config?.tag ? cat.border : 'rgba(255,255,255,0.08)'}`,
                padding: '10px 12px',
                fontSize: 12.5, color: '#c8d4ec',
                outline: 'none', cursor: 'pointer',
              }}
            >
              <option value="">Selecione uma tag...</option>
              <option value="urgente">🔴 Urgente</option>
              <option value="followup">🟡 Follow-up</option>
              <option value="proposta">🟠 Proposta</option>
              <option value="fechado">🟢 Fechado</option>
              <option value="demo">🔵 Demo</option>
              <option value="enterprise">🟣 Enterprise</option>
            </select>
          </div>
        )}

        {/* Wait time field */}
        {node.type === 'aguardar' && (
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#7888a8', display: 'block', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Tempo de Espera</label>
            <div style={{ display: 'flex', gap: 10 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 10, color: '#5a6480', display: 'block', marginBottom: 5 }}>Dias</label>
                <input
                  type="number" min={0} max={30}
                  value={node.config?.days ?? 0}
                  onChange={e => update('days', parseInt(e.target.value) || 0)}
                  style={inputStyle(cat, typeMeta)}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 10, color: '#5a6480', display: 'block', marginBottom: 5 }}>Horas</label>
                <input
                  type="number" min={0} max={23}
                  value={node.config?.hours ?? 0}
                  onChange={e => update('hours', parseInt(e.target.value) || 0)}
                  style={inputStyle(cat, typeMeta)}
                />
              </div>
            </div>
          </div>
        )}

        {/* CRM column field */}
        {node.type === 'mover_crm' && (
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#7888a8', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Mover Para Coluna</label>
            <select
              value={node.config?.column ?? ''}
              onChange={e => update('column', e.target.value)}
              style={{
                width: '100%', borderRadius: 10,
                background: 'rgba(12,17,32,0.95)',
                border: `1px solid ${node.config?.column ? cat.border : 'rgba(255,255,255,0.08)'}`,
                padding: '10px 12px',
                fontSize: 12.5, color: '#c8d4ec',
                outline: 'none', cursor: 'pointer',
              }}
            >
              <option value="">Selecione a coluna...</option>
              <option value="lead">Lead</option>
              <option value="contato">Contato Feito</option>
              <option value="proposta">Proposta Enviada</option>
              <option value="negociacao">Negociação</option>
              <option value="fechado">Fechado ✅</option>
            </select>
          </div>
        )}

        {/* Condition field */}
        {node.type === 'condicao' && (
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#7888a8', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Condição</label>
            <select
              value={node.config?.condition ?? ''}
              onChange={e => update('condition', e.target.value)}
              style={{
                width: '100%', borderRadius: 10,
                background: 'rgba(12,17,32,0.95)',
                border: `1px solid rgba(255,255,255,0.08)`,
                padding: '10px 12px',
                fontSize: 12.5, color: '#c8d4ec',
                outline: 'none', cursor: 'pointer',
              }}
            >
              <option value="">Selecione a condição...</option>
              <option value="sem_resposta">Sem resposta</option>
              <option value="respondeu">Respondeu</option>
              <option value="tem_tag">Tem tag específica</option>
              <option value="valor_maior">Valor maior que...</option>
            </select>
            <p style={{ fontSize: 10.5, color: '#3e4a60', marginTop: 6 }}>
              Ramifica o fluxo com Sim/Não para a condição.
            </p>
          </div>
        )}

        {/* Nova Mensagem config */}
        {node.type === 'nova_mensagem' && (
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#7888a8', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Palavra-chave (opcional)</label>
            <input
              type="text"
              value={node.config?.keyword ?? ''}
              onChange={e => update('keyword', e.target.value)}
              placeholder="Ex: 'preço', 'interesse'..."
              style={inputStyle(cat, typeMeta)}
            />
            <p style={{ fontSize: 10.5, color: '#3e4a60', marginTop: 6 }}>
              Deixe vazio para disparar em qualquer mensagem.
            </p>
          </div>
        )}

        {/* Node ID (readonly) */}
        <div style={{
          padding: '8px 12px',
          borderRadius: 8,
          background: 'rgba(255,255,255,0.025)',
          border: '1px solid rgba(255,255,255,0.05)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <span style={{ fontSize: 10, color: '#3e4a60', fontFamily: 'JetBrains Mono, monospace' }}>ID: {node.id}</span>
          <Settings2 size={11} style={{ color: '#3e4a60' }} />
        </div>
      </div>

      {/* Delete action */}
      <div style={{ padding: '12px 18px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <button
          onClick={() => onDelete?.(node.id)}
          style={{
            width: '100%', padding: '9px',
            borderRadius: 10,
            background: 'rgba(255,80,80,0.08)',
            border: '1px solid rgba(255,80,80,0.2)',
            color: '#ff6060',
            fontSize: 12.5, fontWeight: 600,
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
            transition: 'all 0.18s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,80,80,0.15)'; e.currentTarget.style.borderColor = 'rgba(255,80,80,0.35)' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,80,80,0.08)'; e.currentTarget.style.borderColor = 'rgba(255,80,80,0.2)' }}
        >
          <Trash2 size={13} />
          Remover Bloco
        </button>
      </div>
    </div>
  )
}

// ── Helpers ───────────────────────────────────────────────────────
function inputStyle(cat, typeMeta) {
  return {
    width: '100%', borderRadius: 10,
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    padding: '10px 12px',
    fontSize: 12.5, color: '#c8d4ec',
    outline: 'none',
    fontFamily: 'Plus Jakarta Sans, sans-serif',
    transition: 'border-color 0.2s',
  }
}
