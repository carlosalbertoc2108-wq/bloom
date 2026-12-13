import { AlertCircle, Bell, Box, ChartNoAxesCombined, CircleDollarSign, CreditCard } from "lucide-react";
import { formatBRL, formatInteger } from "@/lib/money";

type DashboardData = {
  financeiro?: { faturamento?: number; lucro_bruto?: number; lucro_liquido?: number; despesas?: number; recebido?: number; a_pagar?: number; crediario?: number; atrasado?: number };
  estoque?: { unidades?: number; custo?: number; produtos?: number; variacoes?: number; [key: string]: unknown };
  vendas?: number; pecas?: number;
  mensal?: Array<{ mes: string; faturamento: number; lucro_liquido: number }>;
  alertas?: Record<string, number>;
};

export function DashboardView({ dashboard, period, loadError, operationStart }: { dashboard: DashboardData | null; period: {start:string;end:string}; loadError: string | null; operationStart: string | null }) {
  const f = dashboard?.financeiro; const e = dashboard?.estoque;
  const metrics = [
    { label: "Faturamento no período", value: f ? formatBRL(f.faturamento) : "—", note: "Vendas reconhecidas", icon: CircleDollarSign },
    { label: "Lucro líquido gerencial", value: f ? formatBRL(f.lucro_liquido) : "—", note: "Após CMV e despesas", icon: ChartNoAxesCombined },
    { label: "Itens em estoque", value: e ? formatInteger(e.unidades) : "—", note: "Unidades disponíveis", icon: Box },
    { label: "A receber", value: f ? formatBRL(f.crediario) : "—", note: "Saldo de crediários", icon: CreditCard },
  ];
  const alerts = dashboard?.alertas ? Object.entries(dashboard.alertas).filter(([,v])=>v>0) : [];
  const alertLabels: Record<string,string> = {estoque_baixo:"Itens com estoque baixo",parcelas_atrasadas:"Parcelas atrasadas",proximas_parcelas:"Parcelas próximas do vencimento",contas_vencidas:"Contas vencidas",compras_pendentes:"Compras pendentes",divergencias_caixa:"Divergências de caixa",quarentena:"Itens em quarentena",restituicoes:"Restituições pendentes"};
  return <><div className="page-heading"><div><div className="eyebrow">BEM-VINDA À BLOOM MB</div><h1>Seu negócio, em harmonia.</h1><p>Acompanhe a operação da sua loja em um só lugar.</p></div><div className="date-chip">{new Date(period.end+"T12:00:00").toLocaleDateString("pt-BR",{day:"2-digit",month:"long",year:"numeric"})}</div></div>
    <div className="section-heading"><div><h2>Resumo da operação</h2><p>Dados reais do banco · {new Date(period.start+"T12:00:00").toLocaleDateString("pt-BR")} a {new Date(period.end+"T12:00:00").toLocaleDateString("pt-BR")}</p></div><span className="period-pill">Mês atual</span></div>
    {loadError && <div className="inline-warning"><AlertCircle size={17}/> Não foi possível carregar os indicadores: {loadError}</div>}
    <div className="metrics-grid">{metrics.map(({label,value,note,icon:Icon})=><article className="metric-card" key={label}><div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon size={18}/></span></div><div className="metric-value">{value}</div><div className="metric-note">{note}</div></article>)}</div>
    <div className="secondary-metrics"><div><span>Vendas concluídas</span><strong>{dashboard ? formatInteger(dashboard.vendas) : "—"}</strong></div><div><span>Peças vendidas</span><strong>{dashboard ? formatInteger(dashboard.pecas) : "—"}</strong></div><div><span>Recebido</span><strong>{f ? formatBRL(f.recebido) : "—"}</strong></div><div><span>Despesas do período</span><strong>{f ? formatBRL(f.despesas) : "—"}</strong></div></div>
    <div className="lower-grid"><article className="panel chart-panel"><div className="panel-heading"><div><h3>Desempenho da loja</h3><p>Faturamento e lucro líquido por mês</p></div><span className="subtle-tag">Dados do banco</span></div>
      {dashboard?.mensal?.length ? <div className="month-list">{dashboard.mensal.map(m=><div className="month-row" key={m.mes}><span>{m.mes}</span><div className="month-bars"><div className="bar-track"><i style={{width:`${Math.min(100,Math.max(0,(m.faturamento/Math.max(...dashboard.mensal!.map(x=>x.faturamento),1))*100))}%`}}/></div><small>{formatBRL(m.faturamento)}</small></div><small className="month-profit">Lucro {formatBRL(m.lucro_liquido)}</small></div>)}</div>:<div className="empty-chart"><div className="empty-icon"><ChartNoAxesCombined size={25}/></div><strong>Seu histórico começa aqui</strong><span>Quando houver vendas no período, o gráfico será preenchido com os resultados reais.</span></div>}
    </article><article className="panel alerts-panel"><div className="panel-heading"><div><h3>Atenção</h3><p>Alertas e atividades importantes</p></div><span className="alert-count">{alerts.length}</span></div>
      {alerts.length ? <div className="alert-list">{alerts.map(([key,value])=><div key={key}><AlertCircle size={16}/><span>{alertLabels[key]??key}</span><strong>{value}</strong></div>)}</div>:<div className="empty-alert"><div className="empty-icon"><Bell size={22}/></div><strong>{dashboard ? "Nenhum alerta no momento" : "Alertas indisponíveis"}</strong><span>Alertas de estoque, parcelas, contas e caixa são calculados a partir dos registros reais.</span></div>}
    </article></div>
    <div className="note-line"><span>Início da operação no banco: {operationStart ? new Date(operationStart+"T12:00:00").toLocaleDateString("pt-BR") : "não identificado"}</span><span>Lucro líquido gerencial não substitui escrituração contábil.</span></div>
  </>;
}
