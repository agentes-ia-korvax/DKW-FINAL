// ─────────────────────────────────────────────────────────────────
//  Dashboard.jsx — DKW System v5
//  KPIs derivados de dados reais do entityStore + dealsStore
//  Nenhum número mais está hardcoded.
// ─────────────────────────────────────────────────────────────────
import { useEntity }      from '../store/entityStore'
import { useDeals }       from '../store/dealsStore'
import { useNavigateTo }  from '../store/navStore'
import { useChannel }      from '../store/channelStore'
import { formatCurrency, PIPELINE_ETAPAS, LEAD_STATUS } from '../store/entityStore'
import {
  MessageSquare, TrendingUp, Users, Zap, Phone,
  ArrowUpRight, Activity, AlertTriangle, CheckCircle,
  Clock, Target
} from 'lucide-react'

const C = {
  neon:'#00FF88', cyan:'#00d4ff', amber:'#ffb547', purple:'#b47aff',
  rose:'#ff6b9d', red:'#ff6060',
  bg:'rgba(12,17,32,0.9)', border:'rgba(255,255,255,0.07)',
  t1:'#e2e8f8', t2:'#7888a8', t3:'#3e4a60',
}

function KpiCard({ label, value, sub, color, icon: Icon, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: C.bg, border: `1px solid ${C.border}`,
        borderRadius: 16, padding: '18px 20px',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all .18s', display: 'flex', flexDirection: 'column', gap: 10,
      }}
      onMouseEnter={e => { if (onClick) { e.currentTarget.style.borderColor = `${color}35`; e.currentTarget.style.background = 'rgba(15,21,37,0.95)' } }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.background = C.bg }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 11.5, fontWeight: 600, color: C.t2, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{label}</span>
        {Icon && <div style={{ width: 32, height: 32, borderRadius: 10, background: `${color}14`, border: `1px solid ${color}28`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}><Icon size={15}/></div>}
      </div>
      <div>
        <div style={{ fontSize: 26, fontWeight: 800, color: C.t1, fontFamily: "'Outfit',sans-serif", lineHeight: 1 }}>{value}</div>
        {sub && <div style={{ fontSize: 11.5, color: C.t2, marginTop: 5 }}>{sub}</div>}
      </div>
    </div>
  )
}

function LeadRow({ lead, onClick }) {
  const etapa = PIPELINE_ETAPAS[lead.pipelineEtapa]
  const status = LEAD_STATUS[lead.statusLead]
  return (
    <div
      onClick={onClick}
      style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', borderRadius: 12, cursor: 'pointer', transition: 'background .15s' }}
      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <div style={{ width: 34, height: 34, borderRadius: '50%', background: `${lead.cor}22`, border: `1.5px solid ${lead.cor}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11.5, fontWeight: 700, color: lead.cor, flexShrink: 0 }}>{lead.avatar}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: C.t1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{lead.nome}</div>
        <div style={{ fontSize: 11, color: C.t2, marginTop: 1 }}>{lead.empresa}</div>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: C.t1 }}>{formatCurrency(lead.dealValue)}</div>
        <div style={{ fontSize: 10.5, color: etapa?.color ?? C.t2, marginTop: 2 }}>{etapa?.label ?? '—'}</div>
      </div>
      {lead.prioridade === 'urgente' && (
        <div style={{ width: 6, height: 6, borderRadius: '50%', background: C.red, flexShrink: 0, boxShadow: `0 0 6px ${C.red}` }}/>
      )}
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigateTo()
  const { leads, activities, metrics } = useEntity()
  const { deals } = useDeals()
  const { connections } = useChannel()
  const connectedWA = connections.filter(c => c.status === 'connected')

  // Leads com maior valor no pipeline (não fechados)
  const topLeads = [...leads]
    .filter(l => l.statusLead !== 'perdido')
    .sort((a, b) => (b.dealValue ?? 0) - (a.dealValue ?? 0))
    .slice(0, 5)

  // Atividades atrasadas
  const atrasadas = activities.filter(a => a.status === 'atrasada')

  // Distribuição por etapa
  const porEtapa = Object.entries(PIPELINE_ETAPAS).map(([k, v]) => ({
    key: k, label: v.label, color: v.color,
    count: leads.filter(l => l.pipelineEtapa === k).length,
    valor: leads.filter(l => l.pipelineEtapa === k).reduce((s, l) => s + (l.dealValue ?? 0), 0),
  }))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>

      {/* Header */}
      <div>
        <div style={{ fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(0,255,136,0.5)', marginBottom: 4 }}>Overview</div>
        <h2 style={{ fontFamily: "'Outfit',sans-serif", fontSize: '22px', fontWeight: 800, color: C.t1 }}>Dashboard</h2>
        <p style={{ fontSize: '13px', color: C.t2, marginTop: 3 }}>Dados em tempo real — {leads.length} leads ativos</p>
      </div>

      {/* KPIs — todos derivados do estado real */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        <KpiCard
          label="Pipeline Total" icon={TrendingUp} color={C.neon}
          value={formatCurrency(metrics.receitaPipeline)}
          sub={`${leads.length} leads em aberto`}
          onClick={() => navigate('negocios')}
        />
        <KpiCard
          label="Receita Fechada" icon={Target} color={C.cyan}
          value={formatCurrency(metrics.receitaFechada)}
          sub={`${metrics.leadsFechados} negócios fechados`}
          onClick={() => navigate('negocios')}
        />
        <KpiCard
          label="Leads Quentes" icon={Zap} color={C.amber}
          value={metrics.leadsQuentes}
          sub={`${metrics.leadsUrgentes} urgentes agora`}
          onClick={() => navigate('contatos')}
        />
        <KpiCard
          label="Tarefas Abertas" icon={Activity} color={metrics.atividadesAtrasadas > 0 ? C.red : C.purple}
          value={metrics.atividadesPendentes}
          sub={metrics.atividadesAtrasadas > 0 ? `⚠️ ${metrics.atividadesAtrasadas} atrasadas` : `${metrics.atividadesConcluidas} concluídas hoje`}
          onClick={() => navigate('central_atividades')}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

        {/* Top Leads */}
        <div style={{ background: C.bg, border: `1px solid ${C.border}`, borderRadius: 18, overflow: 'hidden' }}>
          <div style={{ padding: '16px 16px 12px', borderBottom: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.t1 }}>Maiores Deals</div>
              <div style={{ fontSize: 11, color: C.t2, marginTop: 2 }}>Top {topLeads.length} por valor</div>
            </div>
            <button onClick={() => navigate('negocios')} style={{ fontSize: 11, fontWeight: 600, color: C.cyan, background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.2)', padding: '5px 10px', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 4 }}>
              Ver CRM <ArrowUpRight size={11}/>
            </button>
          </div>
          <div>
            {topLeads.map(lead => (
              <LeadRow key={lead.id} lead={lead} onClick={() => navigate(lead.convId ? 'conversas' : 'negocios', lead.convId ? { convId: lead.convId } : { dealId: lead.dealId })}/>
            ))}
            {topLeads.length === 0 && (
              <div style={{ padding: 24, textAlign: 'center', color: C.t3, fontSize: 13 }}>Nenhum lead no pipeline</div>
            )}
          </div>
        </div>

        {/* Funil por Etapa */}
        <div style={{ background: C.bg, border: `1px solid ${C.border}`, borderRadius: 18, overflow: 'hidden' }}>
          <div style={{ padding: '16px 16px 12px', borderBottom: `1px solid ${C.border}` }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: C.t1 }}>Funil de Conversão</div>
            <div style={{ fontSize: 11, color: C.t2, marginTop: 2 }}>Leads por etapa do pipeline</div>
          </div>
          <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {porEtapa.map(e => (
              <div key={e.key} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: e.color, flexShrink: 0 }}/>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: C.t1 }}>{e.label}</span>
                    <span style={{ fontSize: 11.5, color: C.t2 }}>{e.count} lead{e.count !== 1 ? 's' : ''} · {formatCurrency(e.valor)}</span>
                  </div>
                  <div style={{ height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', borderRadius: 2, background: e.color, width: `${leads.length ? (e.count / leads.length) * 100 : 0}%`, transition: 'width .4s ease' }}/>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Atividades Atrasadas — aparece só se existirem */}
      {atrasadas.length > 0 && (
        <div style={{ background: 'rgba(255,80,80,0.05)', border: '1px solid rgba(255,80,80,0.15)', borderRadius: 16, padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <AlertTriangle size={16} color={C.red}/>
            <span style={{ fontSize: 13, fontWeight: 700, color: C.red }}>{atrasadas.length} atividade{atrasadas.length > 1 ? 's' : ''} atrasada{atrasadas.length > 1 ? 's' : ''}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {atrasadas.slice(0, 3).map(a => (
              <div key={a.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: 10, background: 'rgba(255,80,80,0.06)' }}>
                <div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: C.t1 }}>{a.titulo}</span>
                  <span style={{ fontSize: 11.5, color: C.t2, marginLeft: 8 }}>{a.leadNome}</span>
                </div>
                <button onClick={() => navigate('central_atividades', { leadId: a.leadId })} style={{ fontSize: 11, fontWeight: 600, color: C.red, background: 'rgba(255,80,80,0.1)', border: '1px solid rgba(255,80,80,0.2)', padding: '4px 10px', borderRadius: 7, cursor: 'pointer', fontFamily: 'inherit' }}>
                  Ver
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Status de Canais */}
      {connections.length > 0 && (
        <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
          {connections.map(conn => (
            <div key={conn.id} style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 14px', borderRadius:12, background:'rgba(12,17,32,0.9)', border:`1px solid ${conn.status==='connected'?'rgba(37,211,102,0.2)':'rgba(255,255,255,0.07)'}` }}>
              <span style={{ width:7, height:7, borderRadius:'50%', background:conn.status==='connected'?'#25d366':'#7888a8', display:'inline-block', animation:conn.status==='connected'?'pulse 2s ease-in-out infinite':'none' }}/>
              <span style={{ fontSize:12, fontWeight:600, color:'#e2e8f8' }}>{conn.displayName}</span>
              {conn.phoneNumber && <span style={{ fontSize:11, color:'#7888a8', fontFamily:"'JetBrains Mono',monospace" }}>{conn.phoneNumber}</span>}
              <span style={{ fontSize:10, fontWeight:700, padding:'1px 7px', borderRadius:5, background:conn.status==='connected'?'rgba(37,211,102,0.1)':'rgba(255,255,255,0.04)', color:conn.status==='connected'?'#00FF88':'#7888a8' }}>
                {conn.status==='connected'?'Online':'Offline'}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Ações Rápidas */}
      <div>
        <div style={{ fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: C.t3, marginBottom: 10 }}>Ações Rápidas</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
          {[
            { icon: MessageSquare, label: 'Conversas',  color: C.neon,   page: 'conversas'          },
            { icon: Users,         label: 'Contatos',   color: C.cyan,   page: 'contatos'           },
            { icon: Zap,           label: 'Automações', color: C.purple, page: 'automacoes'         },
            { icon: TrendingUp,    label: 'Negócios',   color: C.amber,  page: 'negocios'           },
          ].map(a => (
            <button key={a.page} onClick={() => navigate(a.page)}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '13px 16px', borderRadius: 14, background: `${a.color}08`, border: `1px solid ${a.color}18`, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .15s', color: a.color }}
              onMouseEnter={e => { e.currentTarget.style.background = `${a.color}15`; e.currentTarget.style.borderColor = `${a.color}35` }}
              onMouseLeave={e => { e.currentTarget.style.background = `${a.color}08`; e.currentTarget.style.borderColor = `${a.color}18` }}
            >
              <a.icon size={16}/>
              <span style={{ fontSize: 13, fontWeight: 600, color: C.t1 }}>{a.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
