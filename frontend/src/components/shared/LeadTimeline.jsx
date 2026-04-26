// ─────────────────────────────────────────────────────────────────
//  components/shared/LeadTimeline.jsx — Timeline Unificada do Lead
//
//  Exibe a timeline completa de eventos de um lead.
//  Usado em: Conversas (painel), CRM (modal), Ligações, Atividades.
// ─────────────────────────────────────────────────────────────────
import { getTimelineByLeadId } from '../../store/entityStore'

const C = {
  border: 'rgba(255,255,255,0.07)',
  t1: '#e2e8f8', t2: '#7888a8', t3: '#3e4a60',
}

const TYPE_LABEL = {
  mensagem:  'Mensagem',
  ligacao:   'Ligação',
  atividade: 'Atividade',
  pipeline:  'Pipeline',
  automacao: 'Automação',
  ia:        'IA',
  nota:      'Nota',
  tag:       'Tag',
  lead:      'Criação',
  arquivo:   'Arquivo',
}

export default function LeadTimeline({ leadId, maxItems = 999, compact = false }) {
  const events = getTimelineByLeadId(leadId)
  const visible = events.slice(0, maxItems)

  if (!visible.length) {
    return (
      <div style={{ padding: '12px 0', textAlign: 'center', color: C.t3, fontSize: 12 }}>
        Nenhum evento registrado
      </div>
    )
  }

  return (
    <div style={{ position: 'relative' }}>
      {/* Linha vertical */}
      <div style={{
        position: 'absolute', left: compact ? 11 : 13, top: 8, bottom: 8,
        width: 1, background: C.border,
      }} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 6 : 8 }}>
        {visible.map((ev, i) => (
          <div key={ev.id} style={{
            display: 'flex', alignItems: 'flex-start',
            gap: compact ? 10 : 12, position: 'relative',
          }}>
            {/* Dot */}
            <div style={{
              width: compact ? 22 : 26, height: compact ? 22 : 26,
              borderRadius: '50%', flexShrink: 0,
              background: `${ev.color}18`,
              border: `1.5px solid ${ev.color}35`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: compact ? 10 : 12, zIndex: 1,
              boxShadow: `0 0 8px ${ev.color}20`,
            }}>
              {ev.icon}
            </div>

            {/* Content */}
            <div style={{ flex: 1, minWidth: 0, paddingTop: 2 }}>
              <div style={{
                display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', gap: 6, marginBottom: 1,
              }}>
                <span style={{
                  fontSize: compact ? 11 : 12, fontWeight: 600,
                  color: C.t1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {ev.label}
                </span>
                <span style={{ fontSize: 9.5, color: C.t3, flexShrink: 0, fontWeight: 500 }}>
                  {ev.date === 'Hoje' ? ev.time : ev.date}
                </span>
              </div>
              {ev.desc && (
                <p style={{
                  fontSize: compact ? 10.5 : 11.5, color: C.t2, lineHeight: 1.4,
                  margin: 0, overflow: 'hidden', textOverflow: 'ellipsis',
                  whiteSpace: compact ? 'nowrap' : 'normal',
                }}>
                  {ev.desc}
                </p>
              )}
              {!compact && (
                <span style={{
                  fontSize: 9, color: ev.color, fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.06em',
                  marginTop: 2, display: 'block',
                }}>
                  {TYPE_LABEL[ev.type] ?? ev.type}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
