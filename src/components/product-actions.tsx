"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Save, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Variation = { id:number; nome:string; sku:string|null; tamanho:string|null; cor:string|null; estoque_minimo:number; custo_centavos:number; preco_centavos:number };
type Category = { id:number; nome:string };
type Product = { id:number; nome:string; descricao:string|null; categoria_id:number|null; preco_custo_centavos:number; preco_venda_centavos:number };
function cents(value:string) {
  const n=Number(value.trim().replace(/\./g,"").replace(",","."));
  if(!Number.isFinite(n)||n<0) throw new Error("Informe um valor válido.");
  return Math.round(n*100);
}

export function ProductActions({product,variations,categories}:{product:Product;variations:Variation[];categories:Category[]}) {
  const router=useRouter();
  const [editing,setEditing]=useState(false);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [name,setName]=useState(product.nome);
  const [description,setDescription]=useState(product.descricao??"");
  const [category,setCategory]=useState(product.categoria_id?String(product.categoria_id):"");
  const [items,setItems]=useState(variations.map(v=>({id:v.id,size:v.tamanho??"",color:v.cor??"",sku:v.sku??"",minimum:String(v.estoque_minimo),cost:(v.custo_centavos/100).toFixed(2).replace(".",","),price:(v.preco_centavos/100).toFixed(2).replace(".",",")})));

  function changeItem(id:number,key:"size"|"color"|"sku"|"minimum"|"cost"|"price",value:string) {
    setItems(old=>old.map(v=>v.id===id?{...v,[key]:value}:v));
  }

  async function save() {
    if(!name.trim()) {setMessage("Informe o nome do produto.");return;}
    setBusy(true);setMessage("");
    try {
      const prepared=items.map(item=>{
        const minimum=Number(item.minimum);
        if(!Number.isInteger(minimum)||minimum<0) throw new Error("O estoque mínimo deve ser um número inteiro não negativo.");
        return {...item,minimum,costCents:cents(item.cost),priceCents:cents(item.price)};
      });
      const supabase=createClient();
      const first=prepared[0];
      const {error}=await supabase.from("produtos").update({
        nome:name.trim(),descricao:description.trim()||null,categoria_id:category?Number(category):null,
        ...(first?{preco_custo_centavos:first.costCents,preco_venda_centavos:first.priceCents}:{})
      }).eq("id",product.id);
      if(error) throw error;
      for(const item of prepared) {
        const {error:variationError}=await supabase.from("variacoes").update({
          tamanho:item.size.trim(),cor:item.color.trim(),sku:item.sku.trim()||null,
          estoque_minimo:item.minimum,custo_centavos:item.costCents,preco_centavos:item.priceCents
        }).eq("id",item.id).eq("produto_id",product.id);
        if(variationError) throw variationError;
      }
      setMessage("Produto atualizado com sucesso.");setEditing(false);router.refresh();
    } catch(error) {
      setMessage(error instanceof Error?error.message:"Não foi possível atualizar o produto.");
    } finally {setBusy(false);}
  }

  async function archive() {
    const confirmed=window.confirm("Deseja realmente excluir este produto do estoque? Ele será ocultado, mas o histórico de vendas e movimentações será preservado.");
    if(!confirmed) return;
    setBusy(true);setMessage("");
    try {
      const supabase=createClient();
      const {error:variationError}=await supabase.from("variacoes").update({ativo:0}).eq("produto_id",product.id);
      if(variationError) throw variationError;
      const {error}=await supabase.from("produtos").update({ativo:0}).eq("id",product.id);
      if(error) throw error;
      router.refresh();
    } catch(error) {
      setMessage(error instanceof Error?error.message:"Não foi possível excluir o produto.");
    } finally {setBusy(false);}
  }

  return <div className="product-actions">
    <div className="product-action-buttons">
      <button type="button" className="icon-button" title="Editar produto" onClick={()=>{setEditing(!editing);setMessage("");}} disabled={busy}><Pencil size={15}/></button>
      <button type="button" className="icon-button" title="Excluir produto" onClick={archive} disabled={busy}><Trash2 size={15}/></button>
    </div>
    {message&&<small role="status">{message}</small>}
    {editing&&<div className="product-edit-panel">
      <div className="product-edit-heading"><strong>Editar produto</strong><button type="button" className="icon-button" onClick={()=>setEditing(false)}><X size={15}/></button></div>
      <div className="form-grid">
        <label>Nome<input value={name} onChange={e=>setName(e.target.value)} required/></label>
        <label>Categoria<select value={category} onChange={e=>setCategory(e.target.value)}><option value="">Sem categoria</option>{categories.map(c=><option key={c.id} value={c.id}>{c.nome}</option>)}</select></label>
        <label className="wide-field">Descrição<input value={description} onChange={e=>setDescription(e.target.value)}/></label>
      </div>
      <strong>Variações, preços e códigos</strong>
      {items.map(item=><div className="product-edit-variation" key={item.id}>
        <label>Tamanho<input value={item.size} onChange={e=>changeItem(item.id,"size",e.target.value)}/></label>
        <label>Cor<input value={item.color} onChange={e=>changeItem(item.id,"color",e.target.value)}/></label>
        <label>SKU<input value={item.sku} onChange={e=>changeItem(item.id,"sku",e.target.value)}/></label>
        <label>Estoque mínimo<input type="number" min="0" step="1" value={item.minimum} onChange={e=>changeItem(item.id,"minimum",e.target.value)}/></label>
        <label>Custo (R$)<input value={item.cost} inputMode="decimal" onChange={e=>changeItem(item.id,"cost",e.target.value)}/></label>
        <label>Preço (R$)<input value={item.price} inputMode="decimal" onChange={e=>changeItem(item.id,"price",e.target.value)}/></label>
      </div>)}
      <div className="product-form-actions"><span>O estoque atual e o histórico não serão alterados.</span><button type="button" className="primary-button" onClick={save} disabled={busy}><Save size={15}/>{busy?"Salvando...":"Salvar alterações"}</button></div>
    </div>}
  </div>;
}
