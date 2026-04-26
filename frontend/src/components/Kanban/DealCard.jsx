// ─────────────────────────────────────────────────────────────────
//  components/Kanban/DealCard.jsx — Card de Lead/Negócio
//
//  Features:
//    • useSortable do @dnd-kit/sortable para DnD
//    • Glow neon verde quando arrastando
//    • Tags coloridas semânticas
//    • Indicadores WhatsApp / Ligação
//    • Clique abre modal de edição
// ─────────────────────────────────────────────────────────────────
import { useSortable } from '@dnd-kit/sortable'
import { CSS }         from '@dnd-kit/utilities'
import { MessageCircle, Phone, Star, GripVertical, ChevronRight, MessageSquare } from 'lucide-react'
import { TAG_CONFIG } from '../../store/dealsStore'

// ── Formatar moeda ─────────────────────────────────────────────────
function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency', currency: 'BRL', maximumFractionDigits: 0,
  }).format(value)
}

// ── Tag pill ───────────────────────────────────────────────────────
function TagPill({ tagId }) {
  const cfg = TAG_CONFIG[tagId]
  if (!cfg) return null
  return (
    <span style={{
      fontSize: '9.5px', fontWeight: 700, padding: '2px 7px',
      borderRadius: '999px', letterSpacing: '0.04em',
      background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,
      whiteSpace: 'nowrap',
    }}>
      {cfg.label}
    </span>
  )
}

// ── Priority dot ───────────────────────────────────────────────────
const PRIORITY_DOT = {
  urgent: { color: '#ff6060', label: 'Urgente', shadow: 'rgba(255,96,96,0.6)' },
  high:   { color: '#ffb547', label: 'Alta',    shadow: 'rgba(255,181,71,0.5)' },
  normal: null,
}

// ── Main DealCard ──────────────────────────────────────────────────
export default function DealCard({ deal, isDraggingActive, onEdit }) {
  const {
    attributes, listeners, setNodeRef,
    transform, transition, isDragging,
  } = useSortable({
    id: deal.id,
    data: { type: 'deal', deal },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition ?? 'transform 200ms cubic-bezier(0.2,0,0,1)',
  }
  const prio = PRIORITY_DOT[deal.priority]

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        opacity: isDragging ? 0.35 : 1,
      }}
    >
      <div
        onClick={() => !isDragging && onEdit(deal)}
        style={{
          background: isDragging
            ? 'rgba(12,17,32,0.95)'
            : 'rgba(12,17,32,0.85)',
          border: isDragging
            ? '1px solid rgba(0,255,136,0.55)'
            : '1px solid rgba(255,255,255,0.075)',
          borderRadius: '14px',
          padding: '14px 14px 12px',
          cursor: isDragging ? 'grabbing' : 'pointer',
          backdropFilter: 'blur(12px)',
          boxShadow: isDragging
            ? '0 12px 40px rgba(0,0,0,0.7), 0 0 0 1px rgba(0,255,136,0.3), 0 0 24px rgba(0,255,136,0.18)'
            : '0 2px 12px rgba(0,0,0,0.45)',
          transition: 'border-color 180ms, box-shadow 180ms',
          position: 'relative',
          overflow: 'hidden',
          userSelect: 'none',
        }}
        onMouseEnter={e => {
          if (!isDragging) {
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.14)'
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.55)'
          }
        }}
        onMouseLeave={e => {
          if (!isDragging) {
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.075)'
            e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.45)'
          }
        }}
      >
        {/* Drag handle (esquerda) */}
        <div
          {...attributes}
          {...listeners}
          onClick={e => e.stopPropagation()}
          style={{
            position: 'absolute', top: 0, bottom: 0, left: 0,
            width: '20px', display: 'flex', alignItems: 'center',
            justifyContent: 'center', cursor: 'grab',
            color: 'rgba(168,180,208,0.18)',
            transition: 'color 150ms',
            touchAction: 'none',
          }}
          onMouseEnter={e => e.currentTarget.style.color = 'rgba(168,180,208,0.55)'}
          onMouseLeave={e => e.currentTarget.style.color = 'rgba(168,180,208,0.18)'}
        >
          <GripVertical size={13} />
        </div>

        {/* Conteúdo (com padding esquerdo para o handle) */}
        <div style={{ paddingLeft: '14px' }}>

          {/* Linha 1: título + prioridade */}
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
            <span style={{
              fontSize: '13px', fontWeight: 600, color: '#e2e8f8',
              lineHeight: 1.3, flex: 1, minWidth: 0,
            }}>
              {deal.title}
            </span>
            {prio && (
              <span
                title={prio.label}
                style={{
                  width: 7, height: 7, borderRadius: '50%', flexShrink: 0, marginTop: 4,
                  background: prio.color, boxShadow: `0 0 6px ${prio.shadow}`,
                }}
              />
            )}
          </div>

          {/* Empresa */}
          <div style={{ fontSize: '11px', color: 'rgba(168,180,208,0.5)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 4 }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
            {deal.company}
          </div>

          {/* Tags */}
          {deal.tags && deal.tags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 10 }}>
              {deal.tags.map(tag => <TagPill key={tag} tagId={tag} />)}
            </div>
          )}

          {/* Footer: valor + responsável + indicadores */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>

            {/* Valor */}
            <span style={{
              fontFamily: "'Outfit', sans-serif", fontSize: '14px', fontWeight: 700,
              color: '#00FF88', letterSpacing: '-0.02em',
              textShadow: '0 0 12px rgba(0,255,136,0.35)',
            }}>
              {formatCurrency(deal.value)}
            </span>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {/* Indicadores */}
              {deal.hasWhatsapp && (
                <span title="Conversa WhatsApp pendente" style={{
                  width: 22, height: 22, borderRadius: '7px', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  background: 'rgba(0,255,136,0.12)', border: '1px solid rgba(0,255,136,0.22)',
                }}>
                  <MessageCircle size={11} style={{ color: '#00FF88' }} />
                </span>
              )}
              {deal.hasCall && (
                <span title="Ligação agendada" style={{
                  width: 22, height: 22, borderRadius: '7px', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  background: 'rgba(0,212,255,0.12)', border: '1px solid rgba(0,212,255,0.22)',
                }}>
                  <Phone size={11} style={{ color: '#00d4ff' }} />
                </span>
              )}

              {/* Avatar responsável */}
              <span
                title={deal.responsible}
                style={{
                  width: 22, height: 22, borderRadius: '7px', flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '9px', fontWeight: 700,
                  background: `${deal.responsibleColor}22`,
                  border: `1px solid ${deal.responsibleColor}40`,
                  color: deal.responsibleColor,
                }}
              >
                {deal.responsibleInitials}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
