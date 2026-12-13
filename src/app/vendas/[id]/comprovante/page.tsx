import { AppShell } from "@/components/app-shell";
import { PrintButton } from "@/components/print-button";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { notFound } from "next/navigation";

function brl(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default async function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const saleId = Number(id);
  if (!Number.isInteger(saleId) || saleId < 1) notFound();
  const supabase = await createClient();
  const { data: sale, error } = await supabase.from("vendas")
    .select("id,cliente_id,total_centavos,subtotal_centavos,desconto_centavos,status,forma_pagamento,created_at")
    .eq("id", saleId).maybeSingle();
  if (error || !sale) notFound();
  const [{ data: items }, { data: customer }] = await Promise.all([
    supabase.from("itens_venda").select("id,descricao,quantidade,preco_unitario_centavos,preco_total_centavos").eq("venda_id", saleId).order("id"),
    sale.cliente_id ? supabase.from("clientes").select("nome,documento,telefone").eq("id", sale.cliente_id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const date = new Date(sale.created_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
  return <AppShell active="Vendas">
    <div className="page-heading no-print"><div><div className="eyebrow">COMPROVANTE DE COMPRA</div><h1>Venda #{sale.id}</h1><p>Documento para apresentar em solicitações de troca, conforme a política da loja.</p></div><PrintButton label="Baixar comprovante em PDF" /></div>
    <article className="receipt-document">
      <header className="receipt-header"><div className="receipt-brand">BLOOM MB</div><h2>Comprovante de compra e troca</h2><p>Este documento comprova a compra registrada no sistema da loja. Não é documento fiscal.</p></header>
      <div className="receipt-meta"><div><span>Número da venda</span><strong>#{sale.id}</strong></div><div><span>Data da compra</span><strong>{date}</strong></div><div><span>Pagamento</span><strong>{sale.forma_pagamento || "Não informado"}</strong></div><div><span>Status</span><strong>{sale.status}</strong></div></div>
      <section className="receipt-customer"><h3>Cliente</h3><p><strong>{customer?.nome || "Consumidor não identificado"}</strong></p>{customer?.documento && <p>CPF/CNPJ: {customer.documento}</p>}{customer?.telefone && <p>Telefone: {customer.telefone}</p>}</section>
      <section><h3>Produtos adquiridos</h3><table className="data-table receipt-table"><thead><tr><th>Descrição</th><th>Qtd.</th><th>Valor unitário</th><th>Total</th></tr></thead><tbody>{(items ?? []).map(item => <tr key={item.id}><td>{item.descricao}</td><td>{item.quantidade}</td><td>{brl(item.preco_unitario_centavos)}</td><td>{brl(Number(item.preco_total_centavos ?? item.preco_unitario_centavos * item.quantidade))}</td></tr>)}</tbody></table></section>
      <div className="receipt-totals"><div><span>Subtotal</span><strong>{brl(sale.subtotal_centavos ?? sale.total_centavos)}</strong></div>{Number(sale.desconto_centavos) > 0 && <div><span>Desconto</span><strong>- {brl(sale.desconto_centavos)}</strong></div>}<div className="receipt-grand-total"><span>Total pago / registrado</span><strong>{brl(sale.total_centavos)}</strong></div></div>
      <footer className="receipt-footer"><strong>Guarde este comprovante.</strong><p>Para solicitar uma troca, apresente este documento à BLOOM MB. A troca está sujeita à conferência da compra, às condições da peça e à política de troca vigente da loja.</p><p>Documento gerado pelo sistema BLOOM MB · Venda #{sale.id}</p></footer>
    </article>
    <div className="no-print" style={{ marginTop: 16 }}><Link href="/vendas" className="secondary-button">Voltar às vendas</Link></div>
  </AppShell>;
}
