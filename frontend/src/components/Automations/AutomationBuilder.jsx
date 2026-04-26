// ─────────────────────────────────────────────────────────────────
//  AutomationBuilder.jsx — DKW System · Canvas Visual de Automações
//
//  Features:
//    • Canvas infinito com fundo de pontos (dots)
//    • Arrastar blocos da paleta para o canvas
//    • Mover nós livremente pelo canvas
//    • Conectar nós com linhas Bezier animadas
//    • Pan com arrastar canvas (clique no fundo)
//    • Zoom com scroll do mouse
//    • Painel de configuração lateral direita
//    • Atalhos: Del = remover nó selecionado, Esc = desselecionar
// ─────────────────────────────────────────────────────────────────
import { useState, useRef, useCallback, useEffect } from 'react'
import { useAutomations, NODE_TYPES } from '../../store/automationsStore'
import {
  AutomationNode, EdgePath, BlockPalette, NodeConfigPanel,
} from './NodeTypes'
import {
  Play, Pause, Save, ZoomIn, ZoomOut,
  RotateCcw, ArrowLeft, Maximize2,
} from 'lucide-react'

// ── Constantes ────────────────────────────────────────────────────
const NODE_WIDTH  = 200
const NODE_HEIGHT = 100
const MIN_ZOOM    = 0.3
const MAX_ZOOM    = 2.0

// ── Utilitário: posição de handle no canvas ───────────────────────
function getHandlePos(node, side) {
  if (side === 'right') return { x: node.x + NODE_WIDTH + 9, y: node.y + 50 }
  return { x: node.x - 9, y: node.y + 50 }
}

// ── AutomationBuilder ─────────────────────────────────────────────
export default function AutomationBuilder({ automationId, onBack }) {
  const {
    automations, updateNodePosition, addNode, deleteNode,
    addEdge, deleteEdge, updateNodeConfig, toggleAutomation,
    updateAutomation,
  } = useAutomations()

  const automation = automations.find(a => a.id === automationId)
  const nodes = automation?.nodes ?? []
  const edges = automation?.edges ?? []

  // ── Canvas state ──────────────────────────────────────────────
  const [pan, setPan]   = useState({ x: 80, y: 40 })
  const [zoom, setZoom] = useState(0.9)

  // ── Interaction state ─────────────────────────────────────────
  const [selectedNodeId, setSelectedNodeId] = useState(null)
  const [draggingNodeId, setDraggingNodeId] = useState(null)
  const [dragOffset, setDragOffset]         = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning]           = useState(false)
  const [panStart, setPanStart]             = useState({ x: 0, y: 0 })

  // ── Connection state ──────────────────────────────────────────
  const [connectingFrom, setConnectingFrom] = useState(null) // nodeId
  const [tempEdgeEnd, setTempEdgeEnd]       = useState({ x: 0, y: 0 })

  // ── Refs ──────────────────────────────────────────────────────
  const canvasRef = useRef(null)
  const svgRef    = useRef(null)

  // ── Canvas → world coords ─────────────────────────────────────
  const canvasToWorld = useCallback((clientX, clientY) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return { x: 0, y: 0 }
    return {
      x: (clientX - rect.left - pan.x) / zoom,
      y: (clientY - rect.top  - pan.y) / zoom,
    }
  }, [pan, zoom])

  // ── Keyboard shortcuts ────────────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') { setSelectedNodeId(null); setConnectingFrom(null) }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedNodeId) {
        if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'SELECT') {
          deleteNode(automationId, selectedNodeId)
          setSelectedNodeId(null)
        }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [selectedNodeId, automationId, deleteNode])

  // ── Drag node ─────────────────────────────────────────────────
  const handleNodeDragStart = useCallback((e, nodeId) => {
    const node = nodes.find(n => n.id === nodeId)
    if (!node) return

    const worldPos = canvasToWorld(e.clientX, e.clientY)
    setDraggingNodeId(nodeId)
    setDragOffset({ x: worldPos.x - node.x, y: worldPos.y - node.y })
  }, [nodes, canvasToWorld])

  // ── Canvas mouse events ───────────────────────────────────────
  const handleCanvasMouseDown = useCallback((e) => {
    if (e.button === 0 && !draggingNodeId && !connectingFrom) {
      setIsPanning(true)
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y })
      setSelectedNodeId(null)
    }
  }, [draggingNodeId, connectingFrom, pan])

  const handleMouseMove = useCallback((e) => {
    // Pan canvas
    if (isPanning) {
      setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y })
      return
    }

    // Drag node
    if (draggingNodeId) {
      const worldPos = canvasToWorld(e.clientX, e.clientY)
      updateNodePosition(automationId, draggingNodeId,
        Math.round(worldPos.x - dragOffset.x),
        Math.round(worldPos.y - dragOffset.y),
      )
      return
    }

    // Temp connection line
    if (connectingFrom) {
      const worldPos = canvasToWorld(e.clientX, e.clientY)
      setTempEdgeEnd(worldPos)
    }
  }, [isPanning, panStart, draggingNodeId, connectingFrom, canvasToWorld, dragOffset, automationId, updateNodePosition])

  const handleMouseUp = useCallback(() => {
    setIsPanning(false)
    setDraggingNodeId(null)
  }, [])

  // ── Zoom ──────────────────────────────────────────────────────
  const handleWheel = useCallback((e) => {
    e.preventDefault()
    const delta  = e.deltaY > 0 ? -0.08 : 0.08
    setZoom(z => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z + delta)))
  }, [])

  useEffect(() => {
    const el = canvasRef.current
    if (!el) return
    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [handleWheel])

  // ── Drop block from palette ───────────────────────────────────
  const handleDrop = useCallback((e) => {
    e.preventDefault()
    const blockType = e.dataTransfer.getData('blockType')
    if (!blockType || !NODE_TYPES[blockType]) return

    const worldPos = canvasToWorld(e.clientX, e.clientY)
    const newNode = {
      id:     `n_${Date.now()}`,
      type:   blockType,
      x:      Math.round(worldPos.x - NODE_WIDTH / 2),
      y:      Math.round(worldPos.y - 50),
      config: {},
    }
    addNode(automationId, newNode)
    setSelectedNodeId(newNode.id)
  }, [canvasToWorld, automationId, addNode])

  // ── Connection logic ──────────────────────────────────────────
  const handleStartConnect = useCallback((nodeId) => {
    const node = nodes.find(n => n.id === nodeId)
    if (!node) return
    const pos = getHandlePos(node, 'right')
    setConnectingFrom(nodeId)
    setTempEdgeEnd(pos)
  }, [nodes])

  const handleCompleteConnect = useCallback((targetNodeId) => {
    if (!connectingFrom || connectingFrom === targetNodeId) {
      setConnectingFrom(null)
      return
    }
    const newEdge = {
      id:     `e_${Date.now()}`,
      source: connectingFrom,
      target: targetNodeId,
    }
    addEdge(automationId, newEdge)
    setConnectingFrom(null)
  }, [connectingFrom, automationId, addEdge])

  const handleCanvasClickForConnect = useCallback(() => {
    if (connectingFrom) setConnectingFrom(null)
  }, [connectingFrom])

  // ── Fit view ──────────────────────────────────────────────────
  const fitView = useCallback(() => {
    if (nodes.length === 0) { setPan({ x: 80, y: 80 }); setZoom(0.9); return }
    const minX = Math.min(...nodes.map(n => n.x))
    const minY = Math.min(...nodes.map(n => n.y))
    const maxX = Math.max(...nodes.map(n => n.x + NODE_WIDTH))
    const maxY = Math.max(...nodes.map(n => n.y + NODE_HEIGHT))
    const rect  = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    const scaleX = (rect.width  - 120) / (maxX - minX || 1)
    const scaleY = (rect.height - 120) / (maxY - minY || 1)
    const newZoom = Math.min(scaleX, scaleY, MAX_ZOOM)
    setZoom(Math.max(newZoom, MIN_ZOOM))
    setPan({
      x: (rect.width  - (maxX + minX) * newZoom) / 2,
      y: (rect.height - (maxY + minY) * newZoom) / 2,
    })
  }, [nodes])

  // ── Selected node data ────────────────────────────────────────
  const selectedNode     = nodes.find(n => n.id === selectedNodeId) ?? null
  const selectedNodeType = selectedNode ? NODE_TYPES[selectedNode.type] : null

  if (!automation) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#5a6480' }}>
      Automação não encontrada.
    </div>
  )

  // ── Render ────────────────────────────────────────────────────
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#070b14', userSelect: 'none' }}>

      {/* ── Top toolbar ── */}
      <div style={{
        height: 52,
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '0 16px',
        background: 'rgba(7,11,20,0.97)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        flexShrink: 0,
        zIndex: 100,
      }}>
        {/* Back */}
        <button
          onClick={onBack}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '6px 12px', borderRadius: 8,
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: '#7888a8', fontSize: 12.5, fontWeight: 500,
            cursor: 'pointer', transition: 'all 0.18s',
          }}
          onMouseEnter={e => { e.currentTarget.style.color = '#c8d4ec'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)' }}
          onMouseLeave={e => { e.currentTarget.style.color = '#7888a8'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)' }}
        >
          <ArrowLeft size={13} />
          Voltar
        </button>

        {/* Divider */}
        <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.08)' }} />

        {/* Automation name */}
        <div>
          <p style={{ fontSize: 13.5, fontWeight: 700, color: '#e2e8f8' }}>{automation.name}</p>
          <p style={{ fontSize: 10.5, color: '#3e4a60' }}>{nodes.length} blocos · {edges.length} conexões</p>
        </div>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Zoom controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <ToolBtn icon={ZoomOut}    onClick={() => setZoom(z => Math.max(MIN_ZOOM, z - 0.1))} />
          <span style={{ fontSize: 11.5, color: '#5a6480', minWidth: 42, textAlign: 'center', fontFamily: 'JetBrains Mono, monospace' }}>
            {Math.round(zoom * 100)}%
          </span>
          <ToolBtn icon={ZoomIn}     onClick={() => setZoom(z => Math.min(MAX_ZOOM, z + 0.1))} />
          <ToolBtn icon={Maximize2}  onClick={fitView} title="Ajustar tela" />
          <ToolBtn icon={RotateCcw}  onClick={() => { setPan({ x: 80, y: 40 }); setZoom(0.9) }} title="Resetar view" />
        </div>

        {/* Divider */}
        <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.08)' }} />

        {/* Toggle active */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, color: '#7888a8' }}>
            {automation.active ? 'Ativo' : 'Inativo'}
          </span>
          <IOSToggle
            value={automation.active}
            onChange={() => toggleAutomation(automationId)}
          />
        </div>

        {/* Save / Run */}
        <button
          onClick={() => updateAutomation({ id: automationId, updatedAt: new Date().toISOString() })}
          style={{
            display: 'flex', alignItems: 'center', gap: 7,
            padding: '7px 14px', borderRadius: 9,
            background: 'rgba(0,255,136,0.12)',
            border: '1px solid rgba(0,255,136,0.25)',
            color: '#00FF88', fontSize: 12.5, fontWeight: 600,
            cursor: 'pointer', transition: 'all 0.18s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,255,136,0.2)'; e.currentTarget.style.boxShadow = '0 0 14px rgba(0,255,136,0.25)' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,255,136,0.12)'; e.currentTarget.style.boxShadow = 'none' }}
        >
          <Save size={13} />
          Salvar Fluxo
        </button>
      </div>

      {/* ── Body: palette + canvas + config ── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* LEFT: Block palette */}
        <BlockPalette />

        {/* CENTER: Canvas */}
        <div
          ref={canvasRef}
          style={{
            flex: 1,
            position: 'relative',
            overflow: 'hidden',
            cursor: isPanning ? 'grabbing' : connectingFrom ? 'crosshair' : 'default',
            background: '#070b14',
            /* Dot grid */
            backgroundImage: 'radial-gradient(circle, rgba(0,255,136,0.12) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onDragOver={e => e.preventDefault()}
          onDrop={handleDrop}
          onClick={handleCanvasClickForConnect}
        >
          {/* Transform container */}
          <div
            style={{
              position: 'absolute',
              transformOrigin: '0 0',
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              width: 4000, height: 3000,
            }}
          >
            {/* SVG Edges */}
            <svg
              ref={svgRef}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', overflow: 'visible' }}
            >
              <defs>
                <filter id="neon-blur">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>

              {/* Existing edges */}
              {edges.map(edge => {
                const src = nodes.find(n => n.id === edge.source)
                const tgt = nodes.find(n => n.id === edge.target)
                if (!src || !tgt) return null
                const srcPos = getHandlePos(src, 'right')
                const tgtPos = getHandlePos(tgt, 'left')
                const srcType = NODE_TYPES[src.type]
                return (
                  <EdgePath
                    key={edge.id}
                    edgeId={edge.id}
                    sourceX={srcPos.x} sourceY={srcPos.y}
                    targetX={tgtPos.x} targetY={tgtPos.y}
                    color={srcType?.color ?? '#00FF88'}
                    onClick={(id) => deleteEdge(automationId, id)}
                  />
                )
              })}

              {/* Temporary edge while connecting */}
              {connectingFrom && (() => {
                const src = nodes.find(n => n.id === connectingFrom)
                if (!src) return null
                const srcPos = getHandlePos(src, 'right')
                const srcType = NODE_TYPES[src.type]
                return (
                  <EdgePath
                    sourceX={srcPos.x} sourceY={srcPos.y}
                    targetX={tempEdgeEnd.x} targetY={tempEdgeEnd.y}
                    color={srcType?.color ?? '#00FF88'}
                    isTemp
                  />
                )
              })()}
            </svg>

            {/* Nodes */}
            {nodes.map(node => {
              const typeMeta = NODE_TYPES[node.type]
              if (!typeMeta) return null
              return (
                <AutomationNode
                  key={node.id}
                  node={node}
                  typeMeta={typeMeta}
                  isSelected={selectedNodeId === node.id}
                  isConnecting={!!connectingFrom}
                  isConnectingSource={connectingFrom === node.id}
                  onSelect={setSelectedNodeId}
                  onDragStart={handleNodeDragStart}
                  onDelete={(id) => { deleteNode(automationId, id); setSelectedNodeId(null) }}
                  onStartConnect={handleStartConnect}
                  onCompleteConnect={handleCompleteConnect}
                />
              )
            })}

            {/* Empty state */}
            {nodes.length === 0 && (
              <div style={{
                position: 'absolute', left: '50%', top: '40%',
                transform: 'translate(-50%,-50%)',
                textAlign: 'center',
                pointerEvents: 'none',
              }}>
                <div style={{
                  width: 72, height: 72, borderRadius: 20, margin: '0 auto 16px',
                  background: 'rgba(0,255,136,0.06)',
                  border: '1px solid rgba(0,255,136,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                    <path d="M4 28L16 6L28 28H4Z" stroke="#00FF88" strokeWidth="1.5" strokeOpacity="0.4" fill="none" />
                    <circle cx="16" cy="18" r="4" stroke="#00FF88" strokeWidth="1.5" strokeOpacity="0.4" fill="none" />
                  </svg>
                </div>
                <p style={{ fontSize: 15, fontWeight: 600, color: '#3e4a60', marginBottom: 6 }}>Canvas vazio</p>
                <p style={{ fontSize: 12.5, color: '#2a3448' }}>Arraste blocos da paleta esquerda para começar.</p>
              </div>
            )}
          </div>

          {/* Connecting mode hint */}
          {connectingFrom && (
            <div style={{
              position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)',
              padding: '8px 16px', borderRadius: 20,
              background: 'rgba(7,11,20,0.95)',
              border: '1px solid rgba(0,212,255,0.3)',
              color: '#00d4ff', fontSize: 12, fontWeight: 500,
              boxShadow: '0 0 20px rgba(0,212,255,0.2)',
              pointerEvents: 'none',
            }}>
              🔗 Clique no handle esquerdo de um bloco para conectar · ESC para cancelar
            </div>
          )}

          {/* Mini hint bottom right */}
          <div style={{
            position: 'absolute', bottom: 12, right: 12,
            display: 'flex', gap: 6, alignItems: 'center',
            pointerEvents: 'none',
          }}>
            <span style={{ fontSize: 10, color: '#2a3448' }}>Scroll = zoom · Arrastar fundo = mover canvas · DEL = remover bloco</span>
          </div>
        </div>

        {/* RIGHT: Config panel */}
        {selectedNode && selectedNodeType && (
          <NodeConfigPanel
            node={selectedNode}
            typeMeta={selectedNodeType}
            onClose={() => setSelectedNodeId(null)}
            onUpdateConfig={(config) => updateNodeConfig(automationId, selectedNode.id, config)}
            onDelete={(id) => { deleteNode(automationId, id); setSelectedNodeId(null) }}
          />
        )}
      </div>
    </div>
  )
}

// ── Toolbar button ────────────────────────────────────────────────
function ToolBtn({ icon: Icon, onClick, title }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        width: 30, height: 30, borderRadius: 8,
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.08)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', color: '#5a6480', transition: 'all 0.15s',
      }}
      onMouseEnter={e => { e.currentTarget.style.color = '#c8d4ec'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)' }}
      onMouseLeave={e => { e.currentTarget.style.color = '#5a6480'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)' }}
    >
      <Icon size={13} />
    </button>
  )
}

// ── iOS Toggle ────────────────────────────────────────────────────
function IOSToggle({ value, onChange }) {
  return (
    <div
      onClick={onChange}
      style={{
        width: 44, height: 24, borderRadius: 12,
        background: value ? '#00FF88' : 'rgba(255,255,255,0.1)',
        border: `1px solid ${value ? 'rgba(0,255,136,0.4)' : 'rgba(255,255,255,0.1)'}`,
        position: 'relative', cursor: 'pointer',
        transition: 'all 0.25s',
        boxShadow: value ? '0 0 14px rgba(0,255,136,0.4)' : 'none',
        flexShrink: 0,
      }}
    >
      <div style={{
        position: 'absolute',
        top: 2,
        left: value ? 22 : 2,
        width: 18, height: 18,
        borderRadius: '50%',
        background: value ? '#060912' : 'rgba(255,255,255,0.5)',
        transition: 'left 0.25s',
        boxShadow: '0 1px 4px rgba(0,0,0,0.4)',
      }} />
    </div>
  )
}
