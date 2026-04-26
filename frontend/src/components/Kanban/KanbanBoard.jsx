// ─────────────────────────────────────────────────────────────────
//  KanbanBoard.jsx — DnD Corrigido (padrão oficial dnd-kit Kanban)
//
//  BUG ANTERIOR: handleDragOver mutava o estado global (moveDeal)
//  durante o drag, corrompendo closures e perdendo o card.
//
//  SOLUÇÃO: estado local de "onde o card está" durante o drag
//  (activeId + overId). O estado global só é commitado no dragEnd.
// ─────────────────────────────────────────────────────────────────
import { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import {
  DndContext, DragOverlay,
  PointerSensor, TouchSensor,
  useSensor, useSensors,
  closestCenter, pointerWithin, rectIntersection,
  getFirstCollision,
} from '@dnd-kit/core'

import { useDeals, COLUMNS, TAG_CONFIG } from '../../store/dealsStore'
import KanbanColumn from './KanbanColumn'
import DealCard     from './DealCard'
import LeadModal    from './LeadModal'
import { Search, Plus, TrendingUp, DollarSign, CheckCircle2, X, RefreshCw } from 'lucide-react'
import { useNavCtx, useClearNavCtx } from '../../store/navStore'
import { useEntity } from '../../store/entityStore'

function formatK(v) {
  if (v >= 1e6) return 'R$\u00a0' + (v / 1e6).toFixed(1) + 'M'
  if (v >= 1000) return 'R$\u00a0' + (v / 1000).toFixed(0) + 'k'
  return 'R$\u00a0' + v
}

function StatBadge({ icon: Icon, label, value, color }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 16px', borderRadius:'14px', background:'rgba(12,17,32,0.8)', border:'1px solid rgba(255,255,255,0.07)', backdropFilter:'blur(8px)' }}>
      <div style={{ width:32, height:32, borderRadius:'10px', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', background:`${color}18`, border:`1px solid ${color}30` }}>
        <Icon size={15} style={{ color }} />
      </div>
      <div>
        <div style={{ fontSize:'10px', color:'rgba(168,180,208,0.5)', fontWeight:600, letterSpacing:'0.1em', textTransform:'uppercase' }}>{label}</div>
        <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:'17px', fontWeight:700, color, lineHeight:1.2 }}>{value}</div>
      </div>
    </div>
  )
}

export default function KanbanBoard() {
  const { deals, dealsByColumn, totalPipeline, moveDeal, reorderInColumn } = useDeals()
  const navCtx   = useNavCtx()
  const clearNav = useClearNavCtx()
  const { updatePipeline, getLeadByDeal } = useEntity()

  // ── Estado LOCAL de drag (NÃO muta o store durante o arrasto) ────
  const [activeId, setActiveId]   = useState(null)   // id do card sendo arrastado
  const [clonedDeals, setClonedDeals] = useState(null) // snapshot no início do drag
  const lastOverId = useRef(null)
  const recentlyMovedToNewContainer = useRef(false)

  const [searchQuery, setSearchQuery]     = useState('')
  const [activeTagFilter, setActiveTagFilter] = useState(null)
  const [modalState, setModalState]       = useState(null)

  // ── Consumir navCtx: dealId vindo de Conversas, Ligações, Atividades ─────────
  useEffect(() => {
    if (navCtx?.dealId) {
      const deal = deals.find(d => d.id === navCtx.dealId)
      if (deal) setModalState({ mode: 'edit', deal })
      clearNav()
    }
  }, [navCtx?.dealId]) // eslint-disable-line

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor,   { activationConstraint: { delay: 250, tolerance: 8 } }),
  )

  // ── Deal ativo (para o DragOverlay) ──────────────────────────────
  const activeDeal = useMemo(() =>
    (clonedDeals ?? deals).find(d => d.id === activeId) ?? null
  , [activeId, clonedDeals, deals])

  // ── Deals computados para renderização (aplica filtros) ──────────
  const displayDeals = clonedDeals ?? deals   // durante drag usa o snapshot

  const filteredByColumn = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    return COLUMNS.reduce((acc, col) => {
      let colDeals = displayDeals.filter(d => d.columnId === col.id)
      if (q) colDeals = colDeals.filter(d =>
        d.title.toLowerCase().includes(q) ||
        d.company.toLowerCase().includes(q) ||
        d.tags?.some(t => TAG_CONFIG[t]?.label.toLowerCase().includes(q))
      )
      if (activeTagFilter) colDeals = colDeals.filter(d => d.tags?.includes(activeTagFilter))
      acc[col.id] = colDeals
      return acc
    }, {})
  }, [displayDeals, searchQuery, activeTagFilter])

  // ── Stats ─────────────────────────────────────────────────────────
  const closedTotal = deals.filter(d => d.columnId === 'fechado').reduce((s, d) => s + d.value, 0)

  // ── Detecção de colisão customizada ──────────────────────────────
  // Prioriza cards próximos; cai para colunas vazias como fallback
  const collisionDetection = useCallback((args) => {
    if (activeId && COLUMNS.some(c => c.id === activeId)) {
      return closestCenter({ ...args, droppableContainers: args.droppableContainers.filter(c => COLUMNS.some(col => col.id === c.id)) })
    }
    // Primeiro tenta card-a-card
    const pointerCollisions = pointerWithin(args)
    if (pointerCollisions.length > 0) {
      const cardHit = pointerCollisions.find(c => !COLUMNS.some(col => col.id === c.id))
      if (cardHit) { lastOverId.current = cardHit.id; return [cardHit] }
    }
    // Fallback: interseção de retângulos (apanha colunas vazias)
    const rectCollisions = rectIntersection(args)
    const overId = getFirstCollision(rectCollisions, 'id')
    if (overId) {
      if (COLUMNS.some(c => c.id === overId)) {
        // Dentro da coluna, prefere o card mais próximo
        const colCards = args.droppableContainers.filter(c => !COLUMNS.some(col => col.id === c.id) && displayDeals.find(d => d.id === c.id && d.columnId === overId))
        if (colCards.length > 0) {
          const closest = closestCenter({ ...args, droppableContainers: colCards })
          if (closest.length > 0) { lastOverId.current = closest[0].id; return closest }
        }
        lastOverId.current = overId
        return [{ id: overId }]
      }
    }
    return lastOverId.current ? [{ id: lastOverId.current }] : []
  }, [activeId, displayDeals])

  // ── DragStart — tira snapshot do estado atual ─────────────────────
  const handleDragStart = useCallback(({ active }) => {
    setActiveId(active.id)
    setClonedDeals([...deals])   // snapshot imutável durante o drag
  }, [deals])

  // ── DragOver — move APENAS no snapshot local (sem tocar no store) ─
  const handleDragOver = useCallback(({ active, over }) => {
    if (!over || !clonedDeals) return
    const activeId = active.id
    const overId   = over.id

    const overIsColumn = COLUMNS.some(c => c.id === overId)

    setClonedDeals(prev => {
      if (!prev) return prev
      const activeIdx = prev.findIndex(d => d.id === activeId)
      if (activeIdx === -1) return prev

      const activeDeal = prev[activeIdx]
      const toColumnId = overIsColumn
        ? overId
        : (prev.find(d => d.id === overId)?.columnId ?? activeDeal.columnId)

      if (activeDeal.columnId === toColumnId && !overIsColumn) return prev

      // Calcula nova posição
      const overIdx = overIsColumn
        ? prev.filter(d => d.columnId === toColumnId).length   // fim da coluna
        : prev.findIndex(d => d.id === overId)

      const newDeals = prev.filter(d => d.id !== activeId)
      const updated  = { ...activeDeal, columnId: toColumnId }

      if (overIsColumn || overIdx === -1) {
        return [...newDeals, updated]
      } else {
        // Insere antes ou depois dependendo da direção
        const insertAt = newDeals.findIndex(d => d.id === overId)
        newDeals.splice(insertAt >= 0 ? insertAt : newDeals.length, 0, updated)
        return newDeals
      }
    })
  }, [clonedDeals])

  // ── DragEnd — commita o snapshot no store global ──────────────────
  const handleDragEnd = useCallback(({ active, over }) => {
    if (!clonedDeals) { setActiveId(null); return }

    if (over) {
      // Calcula posição final do snapshot
      const finalDeals = clonedDeals
      const activeIdx  = finalDeals.findIndex(d => d.id === active.id)
      if (activeIdx !== -1) {
        const activeDeal    = finalDeals[activeIdx]
        const overIsColumn  = COLUMNS.some(c => c.id === over.id)
        const toColumnId    = overIsColumn
          ? over.id
          : (finalDeals.find(d => d.id === over.id)?.columnId ?? activeDeal.columnId)
        const overDealId    = overIsColumn ? null : over.id

        // Commita no store com a posição do snapshot
        moveDeal({ dealId: active.id, fromColumnId: activeDeal.columnId, toColumnId, overDealId })

        // ── Sincroniza entityStore: atualiza pipelineEtapa do lead vinculado ─
        if (activeDeal.columnId !== toColumnId) {
          const lead = getLeadByDeal(active.id)
          if (lead) updatePipeline(lead.id, toColumnId)
        }
      }
    }

    setActiveId(null)
    setClonedDeals(null)
    lastOverId.current = null
    recentlyMovedToNewContainer.current = false
  }, [clonedDeals, moveDeal])

  const handleDragCancel = useCallback(() => {
    setActiveId(null)
    setClonedDeals(null)
    lastOverId.current = null
  }, [])

  // ── Modal helpers ─────────────────────────────────────────────────
  const openAdd  = col  => setModalState({ mode: 'create', columnId: col })
  const openEdit = deal => setModalState({ mode: 'edit', deal })
  const closeModal = () => setModalState(null)

  const isFiltering = searchQuery || activeTagFilter

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100%' }}>

      {/* ── Topbar ── */}
      <div style={{ marginBottom:20 }}>
        <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:16, gap:12 }}>
          <div>
            <div style={{ fontSize:'9.5px', fontWeight:700, letterSpacing:'0.18em', textTransform:'uppercase', color:'rgba(0,255,136,0.5)', marginBottom:4 }}>CRM</div>
            <h2 style={{ fontFamily:"'Outfit',sans-serif", fontSize:'22px', fontWeight:800, color:'#e2e8f8' }}>Pipeline de Negócios</h2>
            <p style={{ fontSize:'13px', color:'#7888a8', marginTop:3 }}>Arraste os cards entre colunas para mover negócios no funil.</p>
          </div>
          <button onClick={() => openAdd('lead')} style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 20px', borderRadius:'14px', border:'none', cursor:'pointer', background:'linear-gradient(135deg,#00FF88,#00d4aa)', color:'#060912', fontSize:'13px', fontWeight:700, fontFamily:'inherit', boxShadow:'0 4px 20px rgba(0,255,136,0.35)', transition:'all 220ms', whiteSpace:'nowrap', flexShrink:0 }}
            onMouseEnter={e=>{e.currentTarget.style.boxShadow='0 6px 28px rgba(0,255,136,0.55)';e.currentTarget.style.transform='translateY(-1px)'}}
            onMouseLeave={e=>{e.currentTarget.style.boxShadow='0 4px 20px rgba(0,255,136,0.35)';e.currentTarget.style.transform='translateY(0)'}}>
            <Plus size={15}/> Novo Lead
          </button>
        </div>

        <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginBottom:16 }}>
          <StatBadge icon={DollarSign}   label="Pipeline Total"    value={formatK(totalPipeline)} color="#00FF88" />
          <StatBadge icon={TrendingUp}   label="Total de Deals"    value={deals.length}           color="#00d4ff" />
          <StatBadge icon={CheckCircle2} label="Fechados este mês" value={formatK(closedTotal)}   color="#b47aff" />
        </div>

        <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, padding:'9px 14px', borderRadius:'12px', background:'rgba(12,17,32,0.85)', border:isFiltering?'1px solid rgba(0,255,136,0.3)':'1px solid rgba(255,255,255,0.08)', backdropFilter:'blur(8px)', flex:'1 1 220px', maxWidth:'340px' }}>
            <Search size={14} style={{ color: searchQuery ? '#00FF88' : 'rgba(168,180,208,0.4)', flexShrink:0 }}/>
            <input value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} placeholder="Buscar por nome, empresa ou tag..." style={{ flex:1, background:'transparent', border:'none', outline:'none', fontSize:'12.5px', color:'#e2e8f8', fontFamily:'inherit', caretColor:'#00FF88' }}/>
            {searchQuery && <button onClick={()=>setSearchQuery('')} style={{ background:'none', border:'none', cursor:'pointer', color:'rgba(168,180,208,0.5)', display:'flex', padding:0 }}><X size={13}/></button>}
          </div>
          <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
            {Object.entries(TAG_CONFIG).map(([tagId, cfg]) => {
              const active = activeTagFilter === tagId
              return (
                <button key={tagId} onClick={() => setActiveTagFilter(active ? null : tagId)} style={{ padding:'6px 12px', borderRadius:'999px', cursor:'pointer', fontSize:'11px', fontWeight:600, fontFamily:'inherit', border: active ? `1px solid ${cfg.border}` : '1px solid rgba(255,255,255,0.08)', background: active ? cfg.bg : 'rgba(255,255,255,0.04)', color: active ? cfg.color : 'rgba(168,180,208,0.5)', transition:'all 150ms' }}>
                  {cfg.label}
                </button>
              )
            })}
            {isFiltering && (
              <button onClick={() => { setSearchQuery(''); setActiveTagFilter(null) }} style={{ padding:'6px 12px', borderRadius:'999px', cursor:'pointer', fontSize:'11px', fontWeight:600, fontFamily:'inherit', border:'1px solid rgba(255,96,96,0.25)', background:'rgba(255,96,96,0.08)', color:'#ff8080', display:'flex', alignItems:'center', gap:4 }}>
                <RefreshCw size={10}/> Limpar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Board ── */}
      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div style={{ display:'flex', gap:14, overflowX:'auto', overflowY:'hidden', paddingBottom:16, flex:1, scrollbarWidth:'thin', scrollbarColor:'rgba(0,255,136,0.15) transparent', alignItems:'flex-start' }}>
          {COLUMNS.map(col => (
            <KanbanColumn
              key={col.id}
              column={col}
              deals={filteredByColumn[col.id] ?? []}
              activeDealId={activeId}
              onEditDeal={deal => !activeId && openEdit(deal)}
              onAddDeal={openAdd}
            />
          ))}
        </div>

        <DragOverlay dropAnimation={{ duration:180, easing:'cubic-bezier(0.18,0.67,0.6,1.22)' }}>
          {activeDeal ? (
            <div style={{ transform:'rotate(2deg) scale(1.04)', filter:'drop-shadow(0 20px 48px rgba(0,0,0,0.8))' }}>
              <DealCard deal={activeDeal} isDraggingActive onEdit={() => {}} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {modalState && (
        <LeadModal
          deal={modalState.mode === 'edit' ? modalState.deal : null}
          defaultColumnId={modalState.mode === 'create' ? modalState.columnId : undefined}
          onClose={closeModal}
        />
      )}
    </div>
  )
}
