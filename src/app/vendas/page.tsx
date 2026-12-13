import { AppShell } from "@/components/app-shell";
import { SalesForm } from "@/components/sales-form";
import { createClient } from "@/lib/supabase/server";

export default async function SalesPage() {
  const supabase = await createClient();
  const [{ data: variations, error: variationError }, { data: products, error: productError }, { data: customers }, { data: cash }] = await Promise.all([
    supabase.from("variacoes").select("id,produto_id,nome,sku,estoque_atual,preco_centavos").eq("ativo", 1).order("id"),
    supabase.from("produtos").select("id,nome,preco_venda_centavos").eq("ativo", 1).order("nome"),
    supabase.from("clientes").select("id,nome").order("nome"),
    supabase.from("caixas").select("id,nome,saldo_centavos").eq("status", "aberto").maybeSingle(),
  ]);
  const productMap = new Map((products ?? []).map(product => [product.id, product]));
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
    <SalesForm products={saleProducts} customers={customers ?? []} initialCashId={cash?.id ?? null} />
  </AppShell>;
}
