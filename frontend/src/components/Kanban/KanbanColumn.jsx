// ─────────────────────────────────────────────────────────────────
//  components/Kanban/KanbanColumn.jsx — Coluna do Kanban
//
//  Features:
//    • useDroppable do @dnd-kit
//    • Header com label colorido + contagem + soma de valores
//    • Scroll interno independente
//    • Botão "+" para novo lead naquela coluna
//    • Highlight visual quando um card está sobre ela
// ─────────────────────────────────────────────────────────────────
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Plus } from 'lucide-react'
import DealCard from './DealCard'

function formatCurrency(value) {
  if (value >= 1000) {
    return 'R$\u00a0' + (value / 1000).toFixed(value % 1000 === 0 ? 0 : 1) + 'k'
  }
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value)
}

export default function KanbanColumn({ column, deals, activeDealId, onEditDeal, onAddDeal }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id, data: { type: 'column', columnId: column.id } })

  const totalValue = deals.reduce((sum, d) => sum + (d.value || 0), 0)
  const isActive   = deals.some(d => d.id === activeDealId)

  return (
    <div
      style={{
        display: 'flex', flexDirection: 'column',
        width: '272px', flexShrink: 0,
        background: isOver
          ? `rgba(15,21,37,0.92)`
          : 'rgba(10,15,28,0.75)',
        border: isOver
          ? `1px solid ${column.color}35`
          : '1px solid rgba(255,255,255,0.06)',
        borderRadius: '18px',
        backdropFilter: 'blur(12px)',
        boxShadow: isOver
          ? `0 0 0 1px ${column.color}25, 0 8px 32px rgba(0,0,0,0.5)`
          : '0 4px 20px rgba(0,0,0,0.4)',
        transition: 'border-color 200ms, box-shadow 200ms, background 200ms',
        maxHeight: 'calc(100vh - 180px)',
        minHeight: '200px',
      }}
    >
      {/* ── Column Header ── */}
      <div style={{
        padding: '14px 14px 12px',
        borderBottom: '1px solid rgba(255,255,255,0.055)',
        flexShrink: 0,
      }}>
        {/* Top row: dot + label + count */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <span style={{
            width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
            background: column.color,
            boxShadow: `0 0 8px ${column.color}`,
          }} />
          <span style={{
            fontFamily: "'Outfit', sans-serif", fontSize: '13px', fontWeight: 700,
            color: '#c8d4ec', flex: 1,
          }}>
            {column.label}
          </span>
          <span style={{
            minWidth: 22, height: 22, borderRadius: '7px', padding: '0 6px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '11px', fontWeight: 700,
            background: `${column.color}18`, color: column.color,
            border: `1px solid ${column.color}30`,
          }}>
            {deals.length}
          </span>
        </div>

        {/* Total value */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: '9.5px', color: 'rgba(168,180,208,0.4)', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 2 }}>
              Total da etapa
            </div>
            <div style={{
              fontFamily: "'Outfit', sans-serif", fontSize: '18px', fontWeight: 700,
              color: column.color,
              textShadow: `0 0 16px ${column.color}50`,
              lineHeight: 1,
            }}>
              {formatCurrency(totalValue)}
            </div>
          </div>

          {/* Botão + */}
          <button
            onClick={() => onAddDeal(column.id)}
            title={`Novo lead em ${column.label}`}
            style={{
              width: 30, height: 30, borderRadius: '9px',
              background: `${column.color}15`, color: column.color,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', transition: 'all 150ms',
              border: `1px solid ${column.color}25`,
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = `${column.color}28`
              e.currentTarget.style.transform = 'scale(1.1)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = `${column.color}15`
              e.currentTarget.style.transform = 'scale(1)'
            }}
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      {/* ── Cards area (droppable + sortable) ── */}
      <div
        ref={setNodeRef}
        style={{
          flex: 1, overflowY: 'auto', overflowX: 'hidden',
          padding: '10px 10px',
          scrollbarWidth: 'thin',
          scrollbarColor: `${column.color}18 transparent`,
          display: 'flex', flexDirection: 'column', gap: 8,
          // Mínimo para aceitar drops em coluna vazia
          minHeight: '80px',
        }}
      >
        <SortableContext
          items={deals.map(d => d.id)}
          strategy={verticalListSortingStrategy}
        >
          {deals.map(deal => (
            <DealCard
              key={deal.id}
              deal={deal}
              isDraggingActive={activeDealId !== null}
              onEdit={onEditDeal}
            />
          ))}
        </SortableContext>

        {/* Empty state */}
        {deals.length === 0 && (
          <div style={{
            flex: 1, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: 8,
            padding: '24px 12px', borderRadius: '12px',
            border: `1px dashed ${column.color}22`,
            opacity: isOver ? 0.8 : 0.4,
            transition: 'opacity 200ms',
          }}>
            <div style={{ fontSize: '20px', opacity: 0.5 }}>📋</div>
            <span style={{ fontSize: '11.5px', color: '#7888a8', textAlign: 'center' }}>
              Arraste um card aqui
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
