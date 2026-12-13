import { ArrowDownRight, ArrowUpRight, Bell, Box, ChartNoAxesCombined, CircleDollarSign, CreditCard, LayoutDashboard, Package, Search, ShoppingBag, Wallet } from "lucide-react";

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Estoque", icon: Package, active: false },
  { label: "Financeiro", icon: Wallet, active: false },
  { label: "Crediários", icon: CreditCard, active: false },
];

const metrics = [
  { label: "Faturamento do mês", value: "—", note: "Aguardando conexão dos dados", icon: CircleDollarSign },
  { label: "Lucro líquido", value: "—", note: "Calculado com dados reais", icon: ChartNoAxesCombined },
  { label: "Itens em estoque", value: "—", note: "Cadastro ainda não iniciado", icon: Box },
  { label: "A receber", value: "—", note: "Crediários e parcelas", icon: CreditCard },
];

export default function Home() {
  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand-mark"><span className="flower">✿</span><span className="brand-name">BLOOM <small>MB</small></span><span className="brand-caption">GESTÃO COMERCIAL</span></div>
        <div className="nav-label">MENU PRINCIPAL</div>
        <nav>{navigation.map(({ label, icon: Icon, active }) => <a key={label} className={`nav-item ${active ? "active" : ""}`} href={active ? "#inicio" : `#${label.toLowerCase()}`}><Icon size={18} strokeWidth={1.7}/>{label}</a>)}</nav>
        <div className="sidebar-bottom"><div className="profile-avatar">B</div><div><strong>BLOOM MB</strong><span>Área da proprietária</span></div><span className="online-dot"/></div>
      </aside>
      <section className="content" id="inicio">
        <header className="topbar"><div className="breadcrumb">Visão geral <span>/</span> <strong>Dashboard</strong></div><div className="top-actions"><button className="icon-button" aria-label="Buscar"><Search size={18}/></button><button className="icon-button" aria-label="Notificações"><Bell size={18}/></button><div className="date-label">Visão geral da loja</div></div></header>
        <div className="page-heading"><div><div className="eyebrow">BEM-VINDA À BLOOM MB</div><h1>Seu negócio, em harmonia.</h1><p>Acompanhe a operação da sua loja em um só lugar.</p></div><div className="date-chip">Painel de gestão</div></div>
        <div className="section-heading"><div><h2>Resumo da operação</h2><p>Os indicadores aparecerão após a conexão do banco de dados.</p></div><span className="period-pill">Visão mensal</span></div>
        <div className="metrics-grid">{metrics.map(({label,value,note,icon:Icon},i)=><article className="metric-card" key={label}><div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon size={18}/></span></div><div className="metric-value">{value}</div><div className="metric-note">{note}</div></article>)}</div>
        <div className="lower-grid"><article className="panel chart-panel"><div className="panel-heading"><div><h3>Desempenho da loja</h3><p>Faturamento e evolução das vendas</p></div><span className="subtle-tag">Sem dados ainda</span></div><div className="empty-chart"><div className="empty-icon"><ChartNoAxesCombined size={25}/></div><strong>Seu histórico começa aqui</strong><span>Assim que as vendas forem registradas, seus resultados serão exibidos neste espaço.</span></div></article><article className="panel alerts-panel"><div className="panel-heading"><div><h3>Atenção</h3><p>Alertas e atividades importantes</p></div><span className="alert-count">0</span></div><div className="empty-alert"><div className="empty-icon"><Bell size={22}/></div><strong>Nenhum alerta por enquanto</strong><span>Alertas de estoque, parcelas e caixa serão exibidos aqui.</span></div></article></div>
        <footer> B L O O M&nbsp; M B <span>Gestão com cuidado, em cada detalhe.</span></footer>
      </section>
    </main>
  );
}
