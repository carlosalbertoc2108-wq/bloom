import { AppShell } from "@/components/app-shell";
import { SalesForm } from "@/components/sales-form";
import { createClient } from "@/lib/supabase/server";

export default async function SalesPage() {
  const supabase = await createClient();
  const [{ data: variations, error: variationError }, { data: products, error: productError }, { data: customers }, { data: creditRows }, { data: cash }] = await Promise.all([
    supabase.from("variacoes").select("id,produto_id,nome,sku,estoque_atual,preco_centavos").eq("ativo", 1).order("id"),
    supabase.from("produtos").select("id,nome,preco_venda_centavos").eq("ativo", 1).order("nome"),
    supabase.from("clientes").select("id,nome,limite_crediario_centavos").order("nome"),\n    supabase.from("crediarios").select("cliente_id,status,parcelas(valor_centavos,valor_pago_centavos,abatimento_centavos,status)").eq("status", "aberto"),
    supabase.from("caixas").select("id,nome,saldo_centavos").eq("status", "aberto").maybeSingle(),
  ]);
  const usedByClient = new Map<number, number>();\n  for (const credit of creditRows ?? []) {\n    const parts = (credit as any).parcelas ?? [];\n    const used = parts.filter((p: any) => !["quitada", "paga", "cancelada"].includes(p.status)).reduce((sum: number, p: any) => sum + Math.max(0, p.valor_centavos - (p.valor_pago_centavos ?? 0) - (p.abatimento_centavos ?? 0)), 0);\n    usedByClient.set(credit.cliente_id, (usedByClient.get(credit.cliente_id) ?? 0) + used);\n  }\n  const creditCustomers = (customers ?? []).map(c => ({ ...c, utilizado: usedByClient.get(c.id) ?? 0 }));\n  const productMap = new Map((products ?? []).map(product => [product.id, product]));
  const saleProducts = (variations ?? []).map(variation => {
    const product = productMap.get(variation.produto_id);
    return {
      id: variation.id,
      productId: variation.produto_id,
      name: product?.nome ?? "Produto",
      variation: variation.nome,
      sku: variation.sku ?? "",
      stock: variation.estoque_atual,
      price: variation.preco_centavos ?? product?.preco_venda_centavos ?? 0,
    };
  }).filter(product => product.sku);
  return <AppShell active="Vendas">
    <div className="page-heading"><div><div className="eyebrow">PDV · PONTO DE VENDA</div><h1>Vendas</h1><p>Registre vendas, leia os códigos de barras e gere crediários para clientes.</p></div></div>
    {(variationError || productError) && <div className="inline-warning">Não foi possível carregar o catálogo: {variationError?.message ?? productError?.message}</div>}
    <SalesForm products={saleProducts} customers={creditCustomers} initialCashId={cash?.id ?? null} />
  </AppShell>;
}
