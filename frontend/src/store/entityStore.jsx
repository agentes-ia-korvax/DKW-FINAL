// ─────────────────────────────────────────────────────────────────
//  store/entityStore.jsx — DKW System · Entidade Central v5
//
//  v5: PERSISTÊNCIA REAL via localStorage + novos reducers
//       ADD_LEAD | ADD_TIMELINE_EVENT | COMPLETE_ACTIVITY | UPDATE_ACTIVITY
//       Toda ação agora gera evento na timeline e sobrevive ao reload.
// ─────────────────────────────────────────────────────────────────
import { createContext, useContext, useReducer, useEffect } from 'react'

const LS_KEY_LEADS    = 'dkw_leads_v5'
const LS_KEY_TIMELINE = 'dkw_timeline_v5'
const LS_KEY_ACTIVITIES = 'dkw_activities_v5'

// ── Vocabulário padronizado ───────────────────────────────────────
export const LEAD_STATUS = {
  quente:     { label: 'Lead Quente',    color: '#ff6060', bg: 'rgba(255,80,80,0.12)',    dot: '#ff6060' },
  qualificado:{ label: 'Qualificado',    color: '#00FF88', bg: 'rgba(0,255,136,0.12)',    dot: '#00FF88' },
  frio:       { label: 'Lead Frio',      color: '#7888a8', bg: 'rgba(120,136,168,0.12)',  dot: '#7888a8' },
  fechado:    { label: 'Fechado',        color: '#00d4ff', bg: 'rgba(0,212,255,0.12)',    dot: '#00d4ff' },
  perdido:    { label: 'Perdido',        color: '#ff6b9d', bg: 'rgba(255,107,157,0.12)', dot: '#ff6b9d' },
}

export const PIPELINE_ETAPAS = {
  lead:       { label: 'Lead',              color: '#7888a8' },
  contato:    { label: 'Contato Feito',     color: '#00d4ff' },
  proposta:   { label: 'Proposta Enviada',  color: '#ffb547' },
  negociacao: { label: 'Negociação',        color: '#b47aff' },
  fechado:    { label: 'Fechado',           color: '#00FF88' },
}

export const TAGS_CONFIG = {
  'Lead Quente':      { color: '#ff6060', bg: 'rgba(255,80,80,0.12)',    border: 'rgba(255,80,80,0.28)'    },
  'Proposta Enviada': { color: '#ffb547', bg: 'rgba(255,181,71,0.12)',   border: 'rgba(255,181,71,0.28)'   },
  'Fechado':          { color: '#00FF88', bg: 'rgba(0,255,136,0.12)',    border: 'rgba(0,255,136,0.28)'    },
  'Novo Cliente':     { color: '#00d4ff', bg: 'rgba(0,212,255,0.12)',    border: 'rgba(0,212,255,0.28)'    },
  'Negociação':       { color: '#b47aff', bg: 'rgba(180,122,255,0.12)', border: 'rgba(180,122,255,0.28)'  },
  'Enterprise':       { color: '#b47aff', bg: 'rgba(180,122,255,0.12)', border: 'rgba(180,122,255,0.28)'  },
  'Follow-up':        { color: '#ffb547', bg: 'rgba(255,181,71,0.12)',   border: 'rgba(255,181,71,0.28)'   },
  'Suporte':          { color: '#ff6060', bg: 'rgba(255,80,80,0.12)',    border: 'rgba(255,80,80,0.28)'    },
  'Urgente':          { color: '#ff6060', bg: 'rgba(255,80,80,0.12)',    border: 'rgba(255,80,80,0.28)'    },
  'Demo':             { color: '#00d4ff', bg: 'rgba(0,212,255,0.12)',    border: 'rgba(0,212,255,0.28)'    },
  'Inbound':          { color: '#7888a8', bg: 'rgba(120,136,168,0.12)', border: 'rgba(120,136,168,0.28)'  },
}

// ── Helpers de ID e hora ──────────────────────────────────────────
export function genLeadId()     { return 'l' + Date.now() + Math.random().toString(36).slice(2,6) }
export function genActivityId() { return 'a' + Date.now() + Math.random().toString(36).slice(2,6) }
export function genEventId()    { return 'ev' + Date.now() + Math.random().toString(36).slice(2,6) }
export function horaAgora() {
  return new Date().toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' })
}

// ── LEADS — dados iniciais (usados apenas quando localStorage está vazio) ──
export const LEADS_INICIAIS = [
  {
    id: 'l1', nome: 'Maria Silva', empresa: 'Fintech X LTDA', cnpjLabel: 'Startup Fintech X',
    cargo: 'CEO', email: 'maria@fintechx.com', telefone: '(11) 9 9999-0001',
    avatar: 'MS', cor: '#00FF88', cidade: 'São Paulo, SP', origem: 'Instagram',
    canal: 'whatsapp', provider: 'meta', providerInstance: null,
    statusLead: 'quente', temperatura: 89,
    tags: ['Lead Quente', 'Proposta Enviada', 'Demo', 'Inbound'],
    pipelineEtapa: 'proposta', dealValue: 18000, dealId: 'd1', convId: 'c1',
    atvIds: [2], ligIds: [1], responsavel: 'Ana Lima', responsavelIni: 'AL',
    responsavelCor: '#00d4ff', ultimaInteracao: 'Hoje · 14:32',
    proximaAcao: 'Agendar call de fechamento', sla: '2h sem resposta',
    prioridade: 'alta', notas: 'Cliente muito qualificada. Quer fechar até quinta-feira.',
    createdAt: '2025-01-10',
  },
  {
    id: 'l2', nome: 'Carlos Rocha', empresa: 'Distribuidora Nacional', cnpjLabel: 'Distrib. Brasil',
    cargo: 'Diretor Comercial', email: 'carlos@distrib.com', telefone: '(31) 9 7777-0003',
    avatar: 'CR', cor: '#00d4ff', cidade: 'Belo Horizonte, MG', origem: 'Indicação',
    canal: 'email', provider: 'meta', providerInstance: null,
    statusLead: 'quente', temperatura: 72,
    tags: ['Negociação', 'Enterprise', 'Follow-up'],
    pipelineEtapa: 'negociacao', dealValue: 38000, dealId: 'd7', convId: 'c2',
    atvIds: [5], ligIds: [2], responsavel: 'Pedro Teixeira', responsavelIni: 'PT',
    responsavelCor: '#ffb547', ultimaInteracao: 'Hoje · 13:48',
    proximaAcao: 'Enviar NDA revisado', sla: '1h sem resposta',
    prioridade: 'alta', notas: 'Jurídico analisando cláusula de SLA. Desconto de 10% solicitado.',
    createdAt: '2025-01-03',
  },
  {
    id: 'l3', nome: 'Juliana Matos', empresa: 'FitLife Gyms', cnpjLabel: 'Academia FitLife',
    cargo: 'Proprietária', email: 'ju@fitlife.com', telefone: '(21) 9 8888-0002',
    avatar: 'JM', cor: '#ff6b9d', cidade: 'Rio de Janeiro, RJ', origem: 'Instagram',
    canal: 'instagram', provider: 'meta', providerInstance: null,
    statusLead: 'fechado', temperatura: 100,
    tags: ['Fechado', 'Novo Cliente', 'Inbound'],
    pipelineEtapa: 'proposta', dealValue: 7800, dealId: 'd6', convId: 'c3',
    atvIds: [6], ligIds: [5], responsavel: 'Ana Lima', responsavelIni: 'AL',
    responsavelCor: '#00d4ff', ultimaInteracao: 'Hoje · 12:15',
    proximaAcao: 'Kickoff de implementação', sla: null,
    prioridade: 'normal', notas: 'Cliente fechou plano Pro. Sinal transferido.',
    createdAt: '2025-01-08',
  },
  {
    id: 'l4', nome: 'Roberto Alves', empresa: 'Construtora Alfa', cnpjLabel: 'Alfa Engenharia S/A',
    cargo: 'Diretor de TI', email: 'roberto@alfa.com', telefone: '(41) 9 5555-0005',
    avatar: 'RA', cor: '#ffb547', cidade: 'Curitiba, PR', origem: 'LinkedIn',
    canal: 'whatsapp', provider: 'evolution', providerInstance: 'vendas-sp',
    statusLead: 'frio', temperatura: 45,
    tags: ['Enterprise', 'Follow-up'],
    pipelineEtapa: 'lead', dealValue: 45000, dealId: 'd2', convId: 'c4',
    atvIds: [1], ligIds: [4], responsavel: 'Pedro Teixeira', responsavelIni: 'PT',
    responsavelCor: '#ffb547', ultimaInteracao: 'Hoje · 11:02',
    proximaAcao: 'Retorno após aprovação jurídica', sla: null,
    prioridade: 'urgente', notas: 'Decisão lenta. Aguardando aprovação do jurídico.',
    createdAt: '2025-01-12',
  },
  {
    id: 'l5', nome: 'Fernanda Costa', empresa: 'Ed-Tech Futuro', cnpjLabel: 'Escola Futuro Digital',
    cargo: 'Diretora Pedagógica', email: 'fernanda@futurodigital.com', telefone: '(51) 9 6666-0004',
    avatar: 'FC', cor: '#b47aff', cidade: 'Porto Alegre, RS', origem: 'Google Ads',
    canal: 'email', provider: 'meta', providerInstance: null,
    statusLead: 'quente', temperatura: 81,
    tags: ['Suporte', 'Urgente', 'Demo', 'Follow-up'],
    pipelineEtapa: 'negociacao', dealValue: 15500, dealId: 'd8', convId: 'c5',
    atvIds: [4], ligIds: [3], responsavel: 'Maria Rodrigues', responsavelIni: 'MR',
    responsavelCor: '#00FF88', ultimaInteracao: 'Hoje · 10:44',
    proximaAcao: 'Resolver ticket de suporte urgente', sla: '40min urgente',
    prioridade: 'urgente', notas: 'Sistema de automação apresentou erro. 200 alunos impactados.',
    createdAt: '2025-01-09',
  },
  {
    id: 'l6', nome: 'João Silva', empresa: 'Saúde+ Clínicas', cnpjLabel: 'Saúde+ Clínicas',
    cargo: 'Gerente de TI', email: 'joao@saudemais.com', telefone: '(11) 9 2222-0008',
    avatar: 'JS', cor: '#b47aff', cidade: 'São Paulo, SP', origem: 'Evento',
    canal: 'whatsapp', provider: 'evolution', providerInstance: 'suporte',
    statusLead: 'quente', temperatura: 76,
    tags: ['Urgente', 'Demo'],
    pipelineEtapa: 'contato', dealValue: 12000, dealId: 'd4', convId: null,
    atvIds: [7], ligIds: [7], responsavel: 'João Silva', responsavelIni: 'JS',
    responsavelCor: '#b47aff', ultimaInteracao: 'Ontem · 16:30',
    proximaAcao: 'Call técnica 29/01 às 10:00', sla: null,
    prioridade: 'alta', notas: 'Urgência de implantação em 2 semanas.',
    createdAt: '2025-01-14',
  },
  {
    id: 'l7', nome: 'Carla Ferreira', empresa: 'Bela Vista S/A', cnpjLabel: 'Rede de Hotéis Bela Vista',
    cargo: 'Diretora Comercial', email: 'carla@belavista.com', telefone: '(11) 9 3333-0009',
    avatar: 'CF', cor: '#ff6b9d', cidade: 'São Paulo, SP', origem: 'Outbound',
    canal: 'email', provider: 'meta', providerInstance: null,
    statusLead: 'quente', temperatura: 68,
    tags: ['Enterprise', 'Follow-up'],
    pipelineEtapa: 'proposta', dealValue: 62000, dealId: 'd5', convId: null,
    atvIds: [3], ligIds: [], responsavel: 'Carla Ferreira', responsavelIni: 'CF',
    responsavelCor: '#ff6b9d', ultimaInteracao: 'Hoje · 09:00',
    proximaAcao: 'Enviar proposta revisada às 17:00', sla: null,
    prioridade: 'alta', notas: 'Proposta de R$62k enviada. Maior deal do pipeline.',
    createdAt: '2025-01-05',
  },
]

// ── ATIVIDADES — dados iniciais ───────────────────────────────────
export const ATIVIDADES_INICIAIS = [
  { id: 1, tipo:'ligacao',   titulo:'Retorno de chamada',        leadId:'l4', leadNome:'Roberto Alves',  empresa:'Construtora Alfa',    data:'Hoje · 10:00', status:'atrasada', prioridade:'urgente', responsavel:'Pedro Teixeira', notas:'' },
  { id: 2, tipo:'reuniao',   titulo:'Call de fechamento',        leadId:'l1', leadNome:'Maria Silva',    empresa:'Fintech X LTDA',      data:'Hoje · 14:00', status:'pendente', prioridade:'alta',    responsavel:'Ana Lima',       notas:'Enviar link do Meet antes.' },
  { id: 3, tipo:'tarefa',    titulo:'Enviar proposta revisada',  leadId:'l7', leadNome:'Carla Ferreira', empresa:'Bela Vista S/A',      data:'Hoje · 17:00', status:'pendente', prioridade:'alta',    responsavel:'Carla Ferreira', notas:'' },
  { id: 4, tipo:'followup',  titulo:'Resolver ticket urgente',   leadId:'l5', leadNome:'Fernanda Costa', empresa:'Ed-Tech Futuro',      data:'Hoje · 11:30', status:'atrasada', prioridade:'urgente', responsavel:'Maria Rodrigues',notas:'Ticket #4821 — sistema parado.' },
  { id: 5, tipo:'tarefa',    titulo:'Enviar NDA revisado',       leadId:'l2', leadNome:'Carlos Rocha',   empresa:'Distrib. Nacional',   data:'Amanhã · 11:00', status:'pendente', prioridade:'alta',  responsavel:'João Silva',     notas:'' },
  { id: 6, tipo:'reuniao',   titulo:'Kickoff implementação',     leadId:'l3', leadNome:'Juliana Matos',  empresa:'FitLife Gyms',        data:'Amanhã · 14:00', status:'pendente', prioridade:'normal',responsavel:'Ana Lima',       notas:'' },
  { id: 7, tipo:'ligacao',   titulo:'Call técnica',              leadId:'l6', leadNome:'João Silva',     empresa:'Saúde+ Clínicas',     data:'29/01 · 10:00',  status:'pendente', prioridade:'alta',  responsavel:'João Silva',     notas:'' },
]

// ── TIMELINE — dados iniciais ─────────────────────────────────────
export const TIMELINE_INICIAIS = {
  l1: [
    { id:'tl1_1', type:'mensagem',  icon:'💬', label:'Mensagem recebida',          desc:'"Prefiro às 10h 🙏"',                               time:'14:34', date:'Hoje',        color:'#00FF88' },
    { id:'tl1_2', type:'mensagem',  icon:'💬', label:'Mensagem recebida',          desc:'"Podemos agendar uma call?"',                        time:'14:32', date:'Hoje',        color:'#00FF88' },
    { id:'tl1_3', type:'atividade', icon:'📅', label:'Demo agendada',              desc:'Hoje às 14:00 · Ana Lima',                           time:'14:00', date:'Hoje',        color:'#00d4ff' },
    { id:'tl1_4', type:'arquivo',   icon:'📄', label:'Proposta enviada',           desc:'Proposta_DKW_Fintech.pdf · 248 KB',                  time:'14:20', date:'Hoje',        color:'#ffb547' },
    { id:'tl1_5', type:'ligacao',   icon:'📞', label:'Ligação realizada — 08:34', desc:'Ana Lima · "Demonstração do produto. Muito interesse"',time:'09:30', date:'Ontem',       color:'#00FF88' },
    { id:'tl1_6', type:'ia',        icon:'🤖', label:'IA qualificou lead',         desc:'Score: 89/100 — Lead Quente detectado',               time:'10:00', date:'2 dias atrás', color:'#b47aff' },
    { id:'tl1_7', type:'pipeline',  icon:'📊', label:'Movido → Proposta Enviada', desc:'Por Ana Lima · Valor: R$ 18.000',                    time:'11:00', date:'3 dias atrás', color:'#ffb547' },
    { id:'tl1_8', type:'automacao', icon:'⚡', label:'Automação disparada',        desc:'"Boas-vindas ao Lead" executada',                    time:'14:11', date:'4 dias atrás', color:'#ff9f43' },
    { id:'tl1_9', type:'lead',      icon:'🎯', label:'Lead criado',                desc:'Origem: Instagram · Canal: WhatsApp',                time:'14:10', date:'4 dias atrás', color:'#7888a8' },
  ],
  l2: [
    { id:'tl2_1', type:'mensagem',  icon:'📧', label:'E-mail recebido',            desc:'"Precisamos revisar o item 4 do contrato..."',        time:'13:48', date:'Hoje',        color:'#00d4ff' },
    { id:'tl2_2', type:'atividade', icon:'📋', label:'Tarefa — Enviar NDA',        desc:'Amanhã · 11:00 · João Silva',                        time:'11:00', date:'Amanhã',      color:'#ffb547' },
    { id:'tl2_3', type:'ligacao',   icon:'📵', label:'Ligação perdida',            desc:'Tentativa sem atendimento',                          time:'13:48', date:'Hoje',        color:'#ff6060' },
    { id:'tl2_4', type:'pipeline',  icon:'📊', label:'Movido → Negociação',        desc:'Por Pedro Teixeira',                                 time:'09:00', date:'2 dias atrás', color:'#b47aff' },
    { id:'tl2_5', type:'lead',      icon:'🎯', label:'Lead criado',                desc:'Origem: Indicação · Canal: E-mail',                  time:'08:00', date:'7 dias atrás', color:'#7888a8' },
  ],
  l3: [
    { id:'tl3_1', type:'pipeline',  icon:'✅', label:'Negócio fechado!',           desc:'Plano Pro · R$ 7.800 · Sinal recebido',              time:'12:15', date:'Hoje',        color:'#00FF88' },
    { id:'tl3_2', type:'ligacao',   icon:'📞', label:'Ligação recebida — 04:15',  desc:'Ana Lima · "Confirmação de pagamento e kickoff"',     time:'09:30', date:'Hoje',        color:'#00FF88' },
    { id:'tl3_3', type:'mensagem',  icon:'📸', label:'Mensagem recebida',          desc:'"Já transferi o sinal. Quando começa?"',              time:'12:15', date:'Hoje',        color:'#ff6b9d' },
    { id:'tl3_4', type:'lead',      icon:'🎯', label:'Lead criado',                desc:'Origem: Instagram · Canal: Instagram DM',            time:'10:00', date:'5 dias atrás', color:'#7888a8' },
  ],
  l4: [
    { id:'tl4_1', type:'mensagem',  icon:'💬', label:'Mensagem recebida',          desc:'"Aguardo o contrato por e-mail. Obrigado!"',          time:'11:02', date:'Hoje',        color:'#ffb547' },
    { id:'tl4_2', type:'ligacao',   icon:'📞', label:'Ligação realizada — 22:10', desc:'Pedro Teixeira · "Cláusulas contratuais. Aguardar jurídico"',time:'10:05', date:'Ontem', color:'#00FF88' },
    { id:'tl4_3', type:'lead',      icon:'🎯', label:'Lead criado',                desc:'Origem: LinkedIn · Canal: WhatsApp',                 time:'09:00', date:'8 dias atrás', color:'#7888a8' },
  ],
  l5: [
    { id:'tl5_1', type:'mensagem',  icon:'📧', label:'E-mail urgente recebido',    desc:'Ticket #4821 — Sistema de automação parado',          time:'10:44', date:'Hoje',        color:'#ff6060' },
    { id:'tl5_2', type:'ligacao',   icon:'📵', label:'Ligação perdida',            desc:'3 tentativas sem atendimento',                       time:'11:20', date:'Hoje',        color:'#ff6060' },
    { id:'tl5_3', type:'lead',      icon:'🎯', label:'Lead criado',                desc:'Origem: Google Ads · Canal: E-mail',                 time:'09:00', date:'6 dias atrás', color:'#7888a8' },
  ],
  l6: [
    { id:'tl6_1', type:'atividade', icon:'📞', label:'Call técnica agendada',      desc:'29/01 · 10:00 · João Silva',                         time:'10:00', date:'29/01',       color:'#00d4ff' },
    { id:'tl6_2', type:'ligacao',   icon:'📞', label:'Ligação realizada — 15:48', desc:'João Silva · "Onboarding inicial"',                   time:'08:30', date:'Ontem',       color:'#00FF88' },
    { id:'tl6_3', type:'lead',      icon:'🎯', label:'Lead criado',                desc:'Origem: Evento · Canal: WhatsApp',                   time:'08:00', date:'4 dias atrás', color:'#7888a8' },
  ],
  l7: [
    { id:'tl7_1', type:'atividade', icon:'📧', label:'Proposta revisada — enviar', desc:'Hoje · 17:00 · Carla Ferreira',                      time:'17:00', date:'Hoje',        color:'#ffb547' },
    { id:'tl7_2', type:'pipeline',  icon:'📊', label:'Proposta enviada',           desc:'R$ 62.000 · Maior deal do pipeline',                 time:'09:00', date:'5 dias atrás', color:'#ffb547' },
    { id:'tl7_3', type:'lead',      icon:'🎯', label:'Lead criado',                desc:'Origem: Outbound · Canal: E-mail',                   time:'08:00', date:'10 dias atrás', color:'#7888a8' },
  ],
}

// ── localStorage helpers ──────────────────────────────────────────
function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch { return fallback }
}
function saveLS(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch {}
}

// ── Helpers estáticos ─────────────────────────────────────────────
export function getLeadById(id)      { return LEADS_INICIAIS.find(l => l.id === id) ?? null }
export function getLeadByDealId(did) { return LEADS_INICIAIS.find(l => l.dealId === did) ?? null }
export function getLeadByConvId(cid) { return LEADS_INICIAIS.find(l => l.convId === cid) ?? null }

export function formatCurrency(v) {
  if (!v) return '—'
  if (v >= 1e6) return 'R$ ' + (v / 1e6).toFixed(1) + 'M'
  if (v >= 1000) return 'R$ ' + (v / 1000).toFixed(0) + 'k'
  return 'R$ ' + v
}

// ── Providers ─────────────────────────────────────────────────────
export const WORKSPACE_CONFIG = {
  providers: {
    meta: { ativo: true, label: 'Meta Oficial', color: '#1877f2', phoneNumberId: 'demo_phone_id' },
    evolution: {
      ativo: true, label: 'Evolution API', color: '#25d366',
      baseUrl: 'https://evolution.demo.com',
      instances: [
        { id: 'vendas-sp',  numero: '+55 11 3000-0001', label: 'Vendas SP'  },
        { id: 'suporte',    numero: '+55 11 3000-0002', label: 'Suporte'    },
        { id: 'prospeccao', numero: '+55 11 3000-0003', label: 'Prospecção' },
      ]
    }
  },
  defaultProvider: 'evolution',
  defaultInstances: { meta: null, evolution: 'vendas-sp' },
  providerRules: [
    { condition: 'canal',             value: 'instagram', provider: 'meta',      instance: null       },
    { condition: 'deal_value_above',  value: 30000,       provider: 'meta',      instance: null       },
    { condition: 'tag_includes',      value: 'Enterprise',provider: 'meta',      instance: null       },
    { condition: 'tag_includes',      value: 'Urgente',   provider: 'evolution', instance: 'suporte'  },
    { condition: 'pipeline_stage',    value: 'proposta',  provider: 'meta',      instance: null       },
  ]
}

export function resolveProvider(lead) {
  const ws = WORKSPACE_CONFIG
  if (lead.provider) {
    const cfg = ws.providers[lead.provider]
    const instanceId = lead.providerInstance ?? ws.defaultInstances[lead.provider]
    const instance   = lead.provider === 'evolution'
      ? ws.providers.evolution.instances.find(i => i.id === instanceId) ?? null : null
    return { provider: lead.provider, instance: instanceId, instanceLabel: instance?.label ?? null, instanceNumero: instance?.numero ?? null, label: cfg.label, color: cfg.color }
  }
  for (const rule of ws.providerRules) {
    let match = false
    if (rule.condition === 'canal'            && lead.canal === rule.value)              match = true
    if (rule.condition === 'deal_value_above' && (lead.dealValue ?? 0) > rule.value)    match = true
    if (rule.condition === 'tag_includes'     && (lead.tags ?? []).includes(rule.value)) match = true
    if (rule.condition === 'pipeline_stage'   && lead.pipelineEtapa === rule.value)     match = true
    if (match) {
      const cfg = ws.providers[rule.provider]
      const instanceId = rule.instance ?? ws.defaultInstances[rule.provider]
      const instance   = rule.provider === 'evolution'
        ? ws.providers.evolution.instances.find(i => i.id === instanceId) ?? null : null
      return { provider: rule.provider, instance: instanceId, instanceLabel: instance?.label ?? null, instanceNumero: instance?.numero ?? null, label: cfg.label, color: cfg.color }
    }
  }
  const def = ws.defaultProvider
  const cfg = ws.providers[def]
  const instanceId = ws.defaultInstances[def]
  return { provider: def, instance: instanceId, instanceLabel: null, instanceNumero: null, label: cfg.label, color: cfg.color }
}

// ── Reducer principal ─────────────────────────────────────────────
function leadsReducer(state, action) {
  switch (action.type) {
    case 'UPDATE_LEAD':
      return state.map(l => l.id === action.id ? { ...l, ...action.patch } : l)
    case 'UPDATE_TAGS':
      return state.map(l => l.id === action.id ? { ...l, tags: action.tags } : l)
    case 'UPDATE_PIPELINE':
      return state.map(l => l.id === action.id ? { ...l, pipelineEtapa: action.etapa } : l)
    case 'UPDATE_NOTA':
      return state.map(l => l.id === action.id ? { ...l, notas: action.notas } : l)
    case 'TOGGLE_FAVORITO':
      return state.map(l => l.id === action.id ? { ...l, favorito: !l.favorito } : l)
    case 'ADD_LEAD':
      return [action.lead, ...state]
    case 'DELETE_LEAD':
      return state.filter(l => l.id !== action.id)
    default:
      return state
  }
}

function timelineReducer(state, action) {
  switch (action.type) {
    case 'ADD_EVENT': {
      const existing = state[action.leadId] ?? []
      return { ...state, [action.leadId]: [action.event, ...existing] }
    }
    case 'INIT_TIMELINE':
      // Merge: preferir dados do LS, mas garantir leads que não existiam ainda
      return { ...action.data }
    default:
      return state
  }
}

function activitiesReducer(state, action) {
  switch (action.type) {
    case 'COMPLETE_ACTIVITY':
      return state.map(a => a.id === action.id ? { ...a, status: 'concluida', concluidaEm: horaAgora() } : a)
    case 'REOPEN_ACTIVITY':
      return state.map(a => a.id === action.id ? { ...a, status: 'pendente', concluidaEm: null } : a)
    case 'ADD_ACTIVITY':
      return [action.activity, ...state]
    case 'UPDATE_ACTIVITY':
      return state.map(a => a.id === action.id ? { ...a, ...action.patch } : a)
    case 'DELETE_ACTIVITY':
      return state.filter(a => a.id !== action.id)
    default:
      return state
  }
}

// ── Context ────────────────────────────────────────────────────────
const EntityContext = createContext(null)

export function EntityProvider({ children }) {
  const [leads, dispatchLeads]           = useReducer(leadsReducer,     loadLS(LS_KEY_LEADS, LEADS_INICIAIS))
  const [timeline, dispatchTimeline]     = useReducer(timelineReducer,  loadLS(LS_KEY_TIMELINE, TIMELINE_INICIAIS))
  const [activities, dispatchActivities] = useReducer(activitiesReducer, loadLS(LS_KEY_ACTIVITIES, ATIVIDADES_INICIAIS))

  // Persistir no localStorage sempre que mudar
  useEffect(() => { saveLS(LS_KEY_LEADS,      leads)      }, [leads])
  useEffect(() => { saveLS(LS_KEY_TIMELINE,   timeline)   }, [timeline])
  useEffect(() => { saveLS(LS_KEY_ACTIVITIES, activities) }, [activities])

  // Helpers reativos
  const getLead       = id  => leads.find(l => l.id === id) ?? null
  const getLeadByDeal = did => leads.find(l => l.dealId === did) ?? null
  const getLeadByConv = cid => leads.find(l => l.convId === cid) ?? null
  const getTimeline   = lid => timeline[lid] ?? []
  const getActivities = lid => lid ? activities.filter(a => a.leadId === lid) : activities

  // Ações de Lead
  const updateLead     = (id, patch)  => dispatchLeads({ type:'UPDATE_LEAD',     id, patch })
  const updateTags     = (id, tags)   => dispatchLeads({ type:'UPDATE_TAGS',     id, tags })
  const updatePipeline = (id, etapa)  => {
    dispatchLeads({ type:'UPDATE_PIPELINE', id, etapa })
    addTimelineEvent(id, {
      type:'pipeline', icon:'📊',
      label:`Movido → ${PIPELINE_ETAPAS[etapa]?.label ?? etapa}`,
      desc:'Alteração manual', time: horaAgora(), date:'Hoje',
      color: PIPELINE_ETAPAS[etapa]?.color ?? '#7888a8'
    })
  }
  const updateNota     = (id, notas)  => dispatchLeads({ type:'UPDATE_NOTA',     id, notas })
  const toggleFavorito = (id)         => dispatchLeads({ type:'TOGGLE_FAVORITO', id })
  const addLead        = (lead)       => {
    const novoLead = { ...lead, id: lead.id ?? genLeadId(), createdAt: new Date().toISOString().split('T')[0] }
    dispatchLeads({ type:'ADD_LEAD', lead: novoLead })
    addTimelineEvent(novoLead.id, {
      type:'lead', icon:'🎯', label:'Lead criado',
      desc:`Origem: ${novoLead.origem ?? 'Manual'} · Canal: ${novoLead.canal ?? '—'}`,
      time: horaAgora(), date:'Hoje', color:'#7888a8'
    })
    return novoLead
  }
  const deleteLead = (id) => dispatchLeads({ type:'DELETE_LEAD', id })

  // Ações de Timeline
  const addTimelineEvent = (leadId, event) => {
    dispatchTimeline({ type:'ADD_EVENT', leadId, event: { ...event, id: genEventId() } })
  }

  // Ações de Atividade
  const completeActivity = (id, leadId) => {
    const atv = activities.find(a => a.id === id)
    dispatchActivities({ type:'COMPLETE_ACTIVITY', id })
    if (atv && leadId) {
      addTimelineEvent(leadId, {
        type:'atividade', icon:'✅', label:`Atividade concluída: ${atv.titulo}`,
        desc:`Por ${atv.responsavel}`, time: horaAgora(), date:'Hoje', color:'#00FF88'
      })
      updateLead(leadId, { ultimaInteracao: `Hoje · ${horaAgora()}` })
    }
  }
  const reopenActivity  = (id) => dispatchActivities({ type:'REOPEN_ACTIVITY', id })
  const addActivity     = (activity) => {
    const nova = { ...activity, id: activity.id ?? genActivityId(), status: activity.status ?? 'pendente' }
    dispatchActivities({ type:'ADD_ACTIVITY', activity: nova })
    if (nova.leadId) {
      addTimelineEvent(nova.leadId, {
        type:'atividade', icon:'📅', label:`Atividade criada: ${nova.titulo}`,
        desc:`${nova.data ?? ''} · ${nova.responsavel ?? ''}`,
        time: horaAgora(), date:'Hoje', color:'#00d4ff'
      })
    }
    return nova
  }
  const updateActivity  = (id, patch) => dispatchActivities({ type:'UPDATE_ACTIVITY', id, patch })
  const deleteActivity  = (id) => dispatchActivities({ type:'DELETE_ACTIVITY', id })

  // ── Métricas derivadas (usadas pelo Dashboard) ─────────────────
  const metrics = {
    totalLeads:      leads.length,
    leadsQuentes:    leads.filter(l => l.statusLead === 'quente').length,
    leadsFechados:   leads.filter(l => l.statusLead === 'fechado').length,
    leadsUrgentes:   leads.filter(l => l.prioridade === 'urgente').length,
    receitaPipeline: leads.reduce((s, l) => s + (l.dealValue ?? 0), 0),
    receitaFechada:  leads.filter(l => l.statusLead === 'fechado').reduce((s, l) => s + (l.dealValue ?? 0), 0),
    atividadesPendentes:  activities.filter(a => a.status === 'pendente' || a.status === 'atrasada').length,
    atividadesAtrasadas:  activities.filter(a => a.status === 'atrasada').length,
    atividadesConcluidas: activities.filter(a => a.status === 'concluida').length,
  }

  const value = {
    leads, timeline, activities, metrics,
    getLead, getLeadByDeal, getLeadByConv, getTimeline, getActivities,
    updateLead, updateTags, updatePipeline, updateNota, toggleFavorito,
    addLead, deleteLead,
    addTimelineEvent,
    completeActivity, reopenActivity, addActivity, updateActivity, deleteActivity,
  }

  return (
    <EntityContext.Provider value={value}>
      {children}
    </EntityContext.Provider>
  )
}

export function useEntity() {
  const ctx = useContext(EntityContext)
  if (!ctx) throw new Error('useEntity must be inside <EntityProvider>')
  return ctx
}

// Compat alias (usado por LeadTimeline)
export function getTimelineByLeadId(lid) { return TIMELINE_INICIAIS[lid] ?? [] }
