// ─────────────────────────────────────────────────────────────────
//  Relatorios.jsx — DKW System v5
//  Deixou de ser PlaceholderPage. Métricas reais do entityStore.
//  Funil, receita, atividades, timeline de conversão.
// ─────────────────────────────────────────────────────────────────
import { useEntity, PIPELINE_ETAPAS, LEAD_STATUS, formatCurrency } from '../store/entityStore'
import { useDeals } from '../store/dealsStore'
import { useNavigateTo } from '../store/navStore'
import { TrendingUp, Target, Activity, Users, ArrowUpRight, CheckCircle } from 'lucide-react'

const C = {
  neon:'#00FF88', cyan:'#00d4ff', amber:'#ffb547', purple:'#b47aff',
  rose:'#ff6b9d', red:'#ff6060',
  bg:'rgba(12,17,32,0.9)', border:'rgba(255,255,255,0.07)',
  t1:'#e2e8f8', t2:'#7888a8', t3:'#3e4a60',
}

// Barra de progresso horizontal simples
function BarraH({ valor, total, color, label, sublabel }) {
  const pct = total > 0 ? Math.min(100, (valor / total) * 100) : 0
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
        <span style={{ fontSize:12.5, fontWeight:600, color:C.t1 }}>{label}</span>
        <span style={{ fontSize:12, color:C.t2 }}>{sublabel}</span>
      </div>
      <div style={{ height:6, borderRadius:3, background:'rgba(255,255,255,0.06)' }}>
        <div style={{ height:'100%', borderRadius:3, background:color, width:`${pct}%`, transition:'width .5s ease' }}/>
      </div>
    </div>
  )
}

// Mini card de KPI
function KpiBox({ label, value, sub, color, icon: Icon, onClick }) {
  return (
    <div onClick={onClick} style={{ background:C.bg, border:`1px solid ${C.border}`, borderRadius:16, padding:'18px 20px', cursor: onClick?'pointer':'default', transition:'all .18s' }}
      onMouseEnter={e=>{ if(onClick) { e.currentTarget.style.borderColor=`${color}35`; e.currentTarget.style.background='rgba(15,21,37,0.95)' }}}
      onMouseLeave={e=>{ e.currentTarget.style.borderColor=C.border; e.currentTarget.style.background=C.bg }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
        <span style={{ fontSize:11, fontWeight:700, color:C.t2, textTransform:'uppercase', letterSpacing:'0.1em' }}>{label}</span>
        {Icon && <div style={{ width:30, height:30, borderRadius:9, background:`${color}14`, border:`1px solid ${color}28`, display:'flex', alignItems:'center', justifyContent:'center', color }}><Icon size={14}/></div>}
      </div>
      <div style={{ fontSize:26, fontWeight:800, color:C.t1, fontFamily:"'Outfit',sans-serif", lineHeight:1 }}>{value}</div>
      {sub && <div style={{ fontSize:11, color:C.t2, marginTop:5 }}>{sub}</div>}
    </div>
  )
}

export default function Relatorios() {
  const navigate = useNavigateTo()
  const { leads, activities, metrics } = useEntity()
  const { deals } = useDeals()

  // Funil por etapa
  const porEtapa = Object.entries(PIPELINE_ETAPAS).map(([k, v]) => {
    const leadsEtapa = leads.filter(l => l.pipelineEtapa === k)
    return {
      key: k, label: v.label, color: v.color,
      count: leadsEtapa.length,
      valor: leadsEtapa.reduce((s, l) => s + (l.dealValue ?? 0), 0),
    }
  })
  const maxCount = Math.max(...porEtapa.map(e => e.count), 1)

  // Conversão: quentes → fechados
  const quentes  = leads.filter(l => l.statusLead === 'quente').length
  const fechados  = leads.filter(l => l.statusLead === 'fechado').length
  const perdidos  = leads.filter(l => l.statusLead === 'perdido').length
  const txConversao = leads.length > 0 ? ((fechados / leads.length) * 100).toFixed(1) : 0

  // Por origem
  const origens = leads.reduce((acc, l) => {
    const o = l.origem ?? 'Direto'
    acc[o] = (acc[o] ?? 0) + 1
    return acc
  }, {})
  const origensArr = Object.entries(origens).sort((a,b) => b[1]-a[1])

  // Por responsável
  const responsaveis = leads.reduce((acc, l) => {
    const r = l.responsavel ?? 'Sem responsável'
    if (!acc[r]) acc[r] = { count:0, valor:0 }
    acc[r].count++
    acc[r].valor += l.dealValue ?? 0
    return acc
  }, {})
  const respArr = Object.entries(responsaveis).sort((a,b) => b[1].valor - a[1].valor)

  // Atividades por tipo
  const tiposAtv = activities.reduce((acc, a) => {
    acc[a.tipo] = (acc[a.tipo] ?? 0) + 1
    return acc
  }, {})

  const TIPO_LABELS = { ligacao:'Ligação', reuniao:'Reunião', tarefa:'Tarefa', followup:'Follow-up' }

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:22 }}>

      {/* Header */}
      <div>
        <div style={{ fontSize:'9.5px', fontWeight:700, letterSpacing:'0.18em', textTransform:'uppercase', color:'rgba(0,212,255,0.5)', marginBottom:4 }}>Analytics</div>
        <h2 style={{ fontFamily:"'Outfit',sans-serif", fontSize:'22px', fontWeight:800, color:C.t1 }}>Relatórios</h2>
        <p style={{ fontSize:'13px', color:C.t2, marginTop:3 }}>Métricas calculadas em tempo real a partir dos seus dados.</p>
      </div>

      {/* KPIs principais */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12 }}>
        <KpiBox label="Pipeline Total"   value={formatCurrency(metrics.receitaPipeline)} color={C.neon}   icon={TrendingUp} sub={`${leads.length} leads`} onClick={() => navigate('negocios')}/>
        <KpiBox label="Receita Fechada"  value={formatCurrency(metrics.receitaFechada)}  color={C.cyan}   icon={Target}     sub={`${fechados} negócios fechados`}/>
        <KpiBox label="Taxa Conversão"   value={`${txConversao}%`}                        color={C.amber}  icon={CheckCircle} sub={`${fechados} de ${leads.length} leads`}/>
        <KpiBox label="Tarefas Abertas"  value={metrics.atividadesPendentes}              color={metrics.atividadesAtrasadas > 0 ? C.red : C.purple} icon={Activity} sub={metrics.atividadesAtrasadas > 0 ? `⚠ ${metrics.atividadesAtrasadas} atrasadas` : 'Em dia'} onClick={() => navigate('central_atividades')}/>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>

        {/* Funil por etapa */}
        <div style={{ background:C.bg, border:`1px solid ${C.border}`, borderRadius:18, padding:22 }}>
          <div style={{ fontSize:13.5, fontWeight:700, color:C.t1, marginBottom:4 }}>Funil de Vendas</div>
          <div style={{ fontSize:11.5, color:C.t2, marginBottom:18 }}>Leads e valor por etapa do pipeline</div>
          {porEtapa.map(e => (
            <BarraH key={e.key} label={e.label} valor={e.count} total={maxCount} color={e.color}
              sublabel={`${e.count} lead${e.count!==1?'s':''} · ${formatCurrency(e.valor)}`}/>
          ))}
        </div>

        {/* Por origem */}
        <div style={{ background:C.bg, border:`1px solid ${C.border}`, borderRadius:18, padding:22 }}>
          <div style={{ fontSize:13.5, fontWeight:700, color:C.t1, marginBottom:4 }}>Origem dos Leads</div>
          <div style={{ fontSize:11.5, color:C.t2, marginBottom:18 }}>Onde seus leads estão vindo</div>
          {origensArr.length > 0 ? origensArr.map(([origem, count]) => (
            <BarraH key={origem} label={origem} valor={count} total={leads.length} color={C.cyan}
              sublabel={`${count} lead${count!==1?'s':''} (${leads.length > 0 ? ((count/leads.length)*100).toFixed(0) : 0}%)`}/>
          )) : <div style={{ fontSize:12, color:C.t3 }}>Nenhum dado disponível</div>}
        </div>

        {/* Por responsável */}
        <div style={{ background:C.bg, border:`1px solid ${C.border}`, borderRadius:18, padding:22 }}>
          <div style={{ fontSize:13.5, fontWeight:700, color:C.t1, marginBottom:4 }}>Performance por Responsável</div>
          <div style={{ fontSize:11.5, color:C.t2, marginBottom:18 }}>Volume e valor de pipeline por agente</div>
          {respArr.length > 0 ? respArr.map(([nome, info]) => (
            <div key={nome} style={{ display:'flex', alignItems:'center', gap:12, padding:'9px 0', borderBottom:`1px solid ${C.border}` }}>
              <div style={{ width:32, height:32, borderRadius:'50%', background:'rgba(255,255,255,0.06)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:C.t1, flexShrink:0 }}>
                {nome.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()}
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:600, color:C.t1 }}>{nome}</div>
                <div style={{ fontSize:11, color:C.t3, marginTop:1 }}>{info.count} lead{info.count!==1?'s':''}</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:13, fontWeight:700, color:C.neon }}>{formatCurrency(info.valor)}</div>
                <div style={{ fontSize:10.5, color:C.t3, marginTop:1 }}>pipeline</div>
              </div>
            </div>
          )) : <div style={{ fontSize:12, color:C.t3 }}>Nenhum dado disponível</div>}
        </div>

        {/* Atividades */}
        <div style={{ background:C.bg, border:`1px solid ${C.border}`, borderRadius:18, padding:22 }}>
          <div style={{ fontSize:13.5, fontWeight:700, color:C.t1, marginBottom:4 }}>Atividades</div>
          <div style={{ fontSize:11.5, color:C.t2, marginBottom:18 }}>Distribuição por tipo e status</div>

          {/* Por tipo */}
          <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginBottom:16 }}>
            {Object.entries(tiposAtv).map(([tipo, count]) => (
              <div key={tipo} style={{ padding:'6px 12px', borderRadius:9, background:'rgba(255,255,255,0.04)', border:`1px solid ${C.border}` }}>
                <span style={{ fontSize:12, fontWeight:600, color:C.t1 }}>{count}</span>
                <span style={{ fontSize:11, color:C.t2, marginLeft:5 }}>{TIPO_LABELS[tipo] ?? tipo}</span>
              </div>
            ))}
          </div>

          {/* Status geral */}
          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
            {[
              { label:'Pendentes',   value:activities.filter(a=>a.status==='pendente').length,  color:C.amber  },
              { label:'Atrasadas',   value:activities.filter(a=>a.status==='atrasada').length,  color:C.red    },
              { label:'Concluídas',  value:activities.filter(a=>a.status==='concluida').length, color:C.neon   },
            ].map(s => (
              <div key={s.label} style={{ display:'flex', alignItems:'center', gap:10 }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background:s.color, flexShrink:0 }}/>
                <span style={{ fontSize:12.5, color:C.t1, flex:1 }}>{s.label}</span>
                <span style={{ fontSize:14, fontWeight:700, color:s.color }}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Status dos leads */}
      <div style={{ background:C.bg, border:`1px solid ${C.border}`, borderRadius:18, padding:22 }}>
        <div style={{ fontSize:13.5, fontWeight:700, color:C.t1, marginBottom:4 }}>Distribuição de Status</div>
        <div style={{ fontSize:11.5, color:C.t2, marginBottom:18 }}>Todos os {leads.length} leads classificados por status</div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:10 }}>
          {Object.entries(LEAD_STATUS).map(([k, v]) => {
            const count = leads.filter(l => l.statusLead === k).length
            const pct   = leads.length > 0 ? ((count / leads.length) * 100).toFixed(0) : 0
            return (
              <div key={k} style={{ textAlign:'center', padding:'14px 10px', background:`${v.color}06`, border:`1px solid ${v.color}20`, borderRadius:12 }}>
                <div style={{ fontSize:24, fontWeight:800, color:v.color, fontFamily:"'Outfit',sans-serif" }}>{count}</div>
                <div style={{ fontSize:11, fontWeight:600, color:v.color, marginTop:4 }}>{v.label}</div>
                <div style={{ fontSize:10.5, color:C.t3, marginTop:2 }}>{pct}%</div>
              </div>
            )
          })}
        </div>
      </div>

    </div>
  )
}
