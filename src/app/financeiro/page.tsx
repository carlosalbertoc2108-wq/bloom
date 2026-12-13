import { AppShell } from "@/components/app-shell";
import { createClient } from "@/lib/supabase/server";
import { formatBRL, formatInteger } from "@/lib/money";
import { Wallet, AlertTriangle } from "lucide-react";

function dates(){const p=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());const o=Object.fromEntries(p.map(x=>[x.type,x.value]));return {start:`${o.year}-${o.month}-01`,end:`${o.year}-${o.month}-${o.day}`};}
export default async function FinancePage(){
 const supabase=await createClient();const {start,end}=dates();
 const [{data:summary,error},{data:expenses},{data:payables},{data:cash},{data:movements}] = await Promise.all([
  supabase.rpc("bloom_resumo_financeiro",{p_inicio:start,p_fim:end}),
  supabase.from("despesas").select("id,descricao,categoria,valor_centavos,status,vencimento,data_competencia").order("data_competencia",{ascending:false}).limit(20),
  supabase.from("contas_pagar").select("id,descricao,valor_centavos,valor_pago_centavos,status,vencimento").order("vencimento").limit(20),
  supabase.from("caixas").select("id,nome,saldo_centavos,status,saldo_inicial_centavos,aberto_em,fechado_em").order("created_at",{ascending:false}).limit(10),
  supabase.from("movimentacoes_financeiras").select("id,tipo,valor_centavos,descricao,forma_pagamento,created_at").order("created_at",{ascending:false}).limit(12)
 ]);
 const s=summary as Record<string,number>|null;
 return <AppShell active="Financeiro"><div className="page-heading"><div><div className="eyebrow">CONTROLE FINANCEIRO</div><h1>Financeiro</h1><p>Faturamento, resultado gerencial, despesas, contas e caixa.</p></div><div className="date-chip">Mês atual</div></div>
 {error&&<div className="inline-warning"><AlertTriangle size={17}/> Falha ao consultar o resumo: {error.message}</div>}
 <div className="metrics-grid">{[{label:"Faturamento",value:s?formatBRL(s.faturamento):"—",note:"Receita reconhecida"},{label:"Lucro bruto",value:s?formatBRL(s.lucro_bruto):"—",note:"Receita menos CMV"},{label:"Lucro líquido",value:s?formatBRL(s.lucro_liquido):"—",note:"Após despesas operacionais"},{label:"Recebimentos",value:s?formatBRL(s.recebido):"—",note:"Valores efetivamente recebidos"}].map(m=><article className="metric-card" key={m.label}><div className="metric-top">{m.label}</div><div className="metric-value">{m.value}</div><div className="metric-note">{m.note}</div></article>)}</div>
 <div className="secondary-metrics"><div><span>Despesas</span><strong>{s?formatBRL(s.despesas):"—"}</strong></div><div><span>Contas a pagar</span><strong>{s?formatBRL(s.a_pagar):"—"}</strong></div><div><span>Crediário a receber</span><strong>{s?formatBRL(s.crediario):"—"}</strong></div><div><span>Parcelas atrasadas</span><strong>{s?formatBRL(s.atrasado):"—"}</strong></div></div>
 <div className="lower-grid"><article className="panel"><div className="panel-heading"><div><h3>Despesas recentes</h3><p>Registros por competência</p></div></div>{expenses?.length?<div className="table-wrap"><table className="data-table"><thead><tr><th>Descrição</th><th>Categoria</th><th>Valor</th><th>Status</th></tr></thead><tbody>{expenses.map(x=><tr key={x.id}><td>{x.descricao}</td><td>{x.categoria??"—"}</td><td>{formatBRL(x.valor_centavos)}</td><td>{x.status}</td></tr>)}</tbody></table></div>:<div className="empty-chart"><div className="empty-icon"><Wallet size={24}/></div><strong>Sem despesas registradas</strong><span>As despesas reais aparecerão aqui.</span></div>}</article>
 <article className="panel"><div className="panel-heading"><div><h3>Contas a pagar</h3><p>Obrigações registradas</p></div></div>{payables?.length?<div className="table-wrap"><table className="data-table"><thead><tr><th>Descrição</th><th>Saldo</th><th>Vencimento</th></tr></thead><tbody>{payables.map(x=><tr key={x.id}><td>{x.descricao}</td><td>{formatBRL(x.valor_centavos-x.valor_pago_centavos)}</td><td>{x.vencimento??"—"}</td></tr>)}</tbody></table></div>:<div className="empty-alert"><strong>Nenhuma conta a pagar</strong><span>As obrigações aparecerão quando forem registradas.</span></div>}</article></div>
 <article className="panel" style={{marginTop:16}}><div className="panel-heading"><div><h3>Caixas</h3><p>Aberturas e fechamentos</p></div></div>{cash?.length?<div className="table-wrap"><table className="data-table"><thead><tr><th>Caixa</th><th>Status</th><th>Saldo atual</th><th>Aberto em</th></tr></thead><tbody>{cash.map(x=><tr key={x.id}><td>{x.nome}</td><td>{x.status}</td><td>{formatBRL(x.saldo_centavos)}</td><td>{x.aberto_em??"—"}</td></tr>)}</tbody></table></div>:<p className="muted-paragraph">Nenhum caixa cadastrado.</p>}</article>
 </AppShell>;
}
