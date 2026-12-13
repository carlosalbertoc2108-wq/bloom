import { AppShell } from "@/components/app-shell";
import { PrintButton } from "@/components/print-button";
import { SkuBarcode } from "@/components/sku-barcode";
import { createClient } from "@/lib/supabase/server";

export default async function LabelsPage() {
  const supabase = await createClient();
  const [{ data: variations, error }, { data: products }] = await Promise.all([
    supabase.from("variacoes").select("id,produto_id,nome,sku,tamanho,cor,preco_centavos").eq("ativo", 1).not("sku", "is", null).order("id"),
    supabase.from("produtos").select("id,nome").eq("ativo", 1),
  ]);
  const productMap = new Map((products ?? []).map(p => [p.id, p.nome]));
  return <AppShell active="Estoque">
    <div className="page-heading no-print"><div><div className="eyebrow">ESTOQUE · ETIQUETAS</div><h1>Etiquetas de produtos</h1><p>Use a opção de imprimir e escolha “Salvar como PDF” para baixar as etiquetas.</p></div><PrintButton label="Baixar etiquetas em PDF" /></div>
    {error && <div className="inline-warning">{error.message}</div>}
    <div className="label-sheet">{(variations ?? []).map(v => <article className="product-label" key={v.id}>
      <strong className="label-brand">BLOOM MB</strong>
      <span className="label-name">{productMap.get(v.produto_id) ?? "Produto"}</span>
      <span className="label-variant">{[v.tamanho, v.cor].filter(Boolean).join(" · ") || v.nome}</span>
      <SkuBarcode value={v.sku!} />
      <strong className="label-sku">{v.sku}</strong>
      <span className="label-price">{((v.preco_centavos ?? 0) / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</span>
    </article>)}</div>
  </AppShell>;
}
