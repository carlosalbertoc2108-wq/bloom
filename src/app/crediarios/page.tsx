import { AppShell } from "@/components/app-shell";
import { createClient } from "@/lib/supabase/server";
import { formatBRL, formatInteger } from "@/lib/money";
import { CreditCard } from "lucide-react";
import Link from "next/link";

export default async function CreditPage(){
 const supabase=await createClient();
 const [{data:installments,error},{data:clients}] = await Promise.all([
  supabase.from("bloom_parcelas").select("id,crediario_id,numero,valor_centavos,valor_pago_centavos,saldo_centavos,vencimento,situacao,cliente_nome,cliente_id").order("vencimento").limit(200),
  supabase.from("clientes").select("id,nome,telefone").order("nome")
 ]);
 const rows=installments??[];
 const open=rows.filter(x=>!["quitada","cancelada"].includes(x.situacao));
 const overdue=rows.filter(x=>x.situacao==="atrasada");
 const total=open.reduce((n,x)=>n+x.saldo_centavos,0);
 return <AppShell active="Crediários"><div className="page-heading"><div><div className="eyebrow">CLIENTES E PARCELAS</div><h1>Crediários</h1><p>Acompanhe os saldos, vencimentos e recebimentos do crediário próprio.</p></div><Link href="/vendas" className="primary-button">Nova venda / crediário</Link></div>
 {error&&<div className="inline-warning">Não foi possível carregar as parcelas: {error.message}</div>}
 <div className="metrics-grid"><article className="metric-card"><div className="metric-top">Clientes cadastrados</div><div className="metric-value">{formatInteger(clients?.length)}</div><div className="metric-note">Base de clientes</div></article><article className="metric-card"><div className="metric-top">Parcelas em aberto</div><div className="metric-value">{formatInteger(open.length)}</div><div className="metric-note">Pendentes ou parciais</div></article><article className="metric-card"><div className="metric-top">Saldo a receber</div><div className="metric-value">{formatBRL(total)}</div><div className="metric-note">Saldo de parcelas abertas</div></article><article className="metric-card"><div className="metric-top">Parcelas atrasadas</div><div className="metric-value">{formatInteger(overdue.length)}</div><div className="metric-note">Exigem acompanhamento</div></article></div>
 <article className="panel" style={{marginTop:18}}><div className="panel-heading"><div><h3>Parcelas e vencimentos</h3><p>Dados vinculados aos crediários e clientes</p></div><span className="subtle-tag">{rows.length} registros</span></div>
 {rows.length?<div className="table-wrap"><table className="data-table"><thead><tr><th>Cliente</th><th>Parcela</th><th>Valor</th><th>Pago</th><th>Saldo</th><th>Vencimento</th><th>Situação</th></tr></thead><tbody>{rows.map(x=><tr key={x.id}><td>{x.cliente_nome}</td><td>#{x.numero}</td><td>{formatBRL(x.valor_centavos)}</td><td>{formatBRL(x.valor_pago_centavos)}</td><td>{formatBRL(x.saldo_centavos)}</td><td>{x.vencimento}</td><td><span className={`status-pill ${x.situacao==="atrasada"?"status-danger":x.situacao==="quitada"?"status-ok":""}`}>{x.situacao}</span></td></tr>)}</tbody></table></div>:<div className="empty-chart"><div className="empty-icon"><CreditCard size={24}/></div><strong>Nenhum crediário registrado</strong><span>Clientes e parcelas aparecerão aqui após as primeiras vendas parceladas.</span></div>}
 </article>
 </AppShell>;
}
