import { AppShell } from "@/components/app-shell";
import { createClient } from "@/lib/supabase/server";
import { formatBRL, formatInteger } from "@/lib/money";
import { Package, AlertTriangle } from "lucide-react";
import { ProductForm } from "@/components/product-form";
import { ProductActions } from "@/components/product-actions";
import { SkuBarcode } from "@/components/sku-barcode";
import Link from "next/link";

export default async function InventoryPage() {
  const supabase = await createClient();
  const [{data: products,error:productError},{data: variations,error:variationError},{data: categories}] = await Promise.all([
    supabase.from("produtos").select("id,nome,descricao,sku,preco_custo_centavos,preco_venda_centavos,ativo,categoria_id").eq("ativo",1).order("nome"),
    supabase.from("variacoes").select("id,produto_id,nome,sku,tamanho,cor,estoque_atual,estoque_minimo,custo_centavos,preco_centavos").eq("ativo",1).order("id"),
    supabase.from("categorias").select("id,nome,codigo").order("nome")
  ]);
  const categoryMap = new Map((categories??[]).map(c=>[c.id,c.nome]));
  const productMap = new Map((products??[]).map(p=>[p.id,p]));
  const low = (variations??[]).filter(v=>v.estoque_atual<=v.estoque_minimo);
  const totalUnits = (variations??[]).reduce((n,v)=>n+v.estoque_atual,0);
  const totalCost = (variations??[]).reduce((n,v)=>n+v.estoque_atual*v.custo_centavos,0);
  return <AppShell active="Estoque"><div className="page-heading"><div><div className="eyebrow">PRODUTOS E OPERAÇÃO</div><h1>Estoque</h1><p>Produtos, variações e disponibilidade registrados no banco.</p></div></div>
    <ProductForm categories={categories??[]}/>
    {(productError||variationError)&&<div className="inline-warning"><AlertTriangle size={17}/> Não foi possível consultar todos os dados: {productError?.message??variationError?.message}</div>}
    <div className="metrics-grid"><article className="metric-card"><div className="metric-top">Produtos ativos</div><div className="metric-value">{formatInteger(products?.length)}</div><div className="metric-note">Cadastros ativos</div></article><article className="metric-card"><div className="metric-top">Unidades disponíveis</div><div className="metric-value">{formatInteger(totalUnits)}</div><div className="metric-note">Soma das variações</div></article><article className="metric-card"><div className="metric-top">Custo do estoque</div><div className="metric-value">{formatBRL(totalCost)}</div><div className="metric-note">Custo registrado por variação</div></article><article className="metric-card"><div className="metric-top">Estoque baixo</div><div className="metric-value">{formatInteger(low.length)}</div><div className="metric-note">Variações no mínimo ou abaixo</div></article></div>
    <article className="panel" style={{marginTop:18}}><div className="panel-heading"><div><h3>Produtos cadastrados</h3><p>Informações atuais do banco de dados</p></div><span className="subtle-tag">{products?.length??0} produtos</span></div>
      {products?.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Produto</th><th>Categoria</th><th>SKU</th><th>Variações</th><th>Unidades</th><th>Preço</th><th>Ações</th></tr></thead><tbody>{products.map(p=>{const vs=(variations??[]).filter(v=>v.produto_id===p.id);return <tr key={p.id}><td><strong>{p.nome}</strong></td><td>{categoryMap.get(p.categoria_id)??"—"}</td><td>{p.sku??"—"}</td><td>{vs.length}</td><td>{vs.reduce((n,v)=>n+v.estoque_atual,0)}</td><td>{formatBRL(p.preco_venda_centavos)}</td><td><ProductActions product={p} variations={vs} categories={categories??[]}/></td></tr>})}</tbody></table></div>:<div className="empty-chart"><div className="empty-icon"><Package size={24}/></div><strong>Nenhum produto cadastrado</strong><span>Cadastre um produto usando o botão Novo produto acima.</span></div>}
    </article>
    <article className="panel" style={{marginTop:16}}><div className="panel-heading"><div><h3>Etiquetas de código de barras</h3><p>Use o SKU de cada variação para imprimir e identificar os produtos na leitura pela câmera.</p></div><Link href="/estoque/etiquetas" className="primary-button">Baixar etiquetas</Link></div>{(variations??[]).length?<div className="table-wrap"><table className="data-table"><thead><tr><th>Produto</th><th>Variação</th><th>SKU / Código</th><th>Etiqueta</th></tr></thead><tbody>{(variations??[]).map(v=><tr key={v.id}><td>{productMap.get(v.produto_id)?.nome??"Produto"}</td><td>{[v.tamanho,v.cor].filter(Boolean).join(" · ")||v.nome}</td><td><strong>{v.sku??"—"}</strong></td><td>{v.sku?<SkuBarcode value={v.sku}/>: "—"}</td></tr>)}</tbody></table></div>:<p className="muted-paragraph">Cadastre variações para gerar as etiquetas.</p>}</article>
    <article className="panel" style={{marginTop:16}}><div className="panel-heading"><div><h3>Variações com atenção</h3><p>Itens no estoque mínimo ou abaixo dele</p></div></div>{low.length?<div className="table-wrap"><table className="data-table"><thead><tr><th>Produto</th><th>Variação</th><th>SKU</th><th>Disponível</th><th>Mínimo</th></tr></thead><tbody>{low.map(v=><tr key={v.id}><td>{productMap.get(v.produto_id)?.nome??"Produto"}</td><td>{[v.tamanho,v.cor].filter(Boolean).join(" · ")||v.nome}</td><td>{v.sku??"—"}</td><td>{v.estoque_atual}</td><td>{v.estoque_minimo}</td></tr>)}</tbody></table></div>:<p className="muted-paragraph">Nenhuma variação em nível crítico.</p>}</article>
  </AppShell>;
}
