"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Category={id:number;nome:string;codigo:string|null};
function cents(value:string){const normalized=value.trim().replace(/\./g,"").replace(",",".");const n=Number(normalized);if(!Number.isFinite(n)||n<0)throw new Error("Informe um valor válido.");return Math.round(n*100);}
export function ProductForm({categories}:{categories:Category[]}){
 const [open,setOpen]=useState(false);const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");
 const [name,setName]=useState("");const [category,setCategory]=useState("");const [description,setDescription]=useState("");const [size,setSize]=useState("Único");const [color,setColor]=useState("Sem cor");const [quantity,setQuantity]=useState("0");const [minimum,setMinimum]=useState("0");const [cost,setCost]=useState("");const [price,setPrice]=useState("");
 const router=useRouter();
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setMessage("");
  try{
   const cat=categories.find(x=>String(x.id)===category);
   const payload={nome:name,descricao:description||null,categoria_id:category||null,subcategoria_id:null,fornecedor_id:null,prefixo_sku:"BLM",custo:cents(cost||"0"),preco:cents(price),variacoes:[{tamanho:size,cor:color,tamanho_codigo:size.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,5)||"UNI",cor_codigo:color.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,5)||"SC",quantidade:Number(quantity),minimo:Number(minimum),custo:cents(cost||"0"),preco:cents(price)}]};
   if(!Number.isInteger(payload.variacoes[0].quantidade)||payload.variacoes[0].quantidade<0||!Number.isInteger(payload.variacoes[0].minimo)||payload.variacoes[0].minimo<0)throw new Error("Quantidade e estoque mínimo devem ser inteiros não negativos.");
   const supabase=createClient();
   const {error}=await supabase.rpc("bloom_salvar_produto",{p_chave:crypto.randomUUID(),p_dados:payload});
   if(error)throw error;
   setMessage("Produto salvo com sucesso.");setName("");setDescription("");setQuantity("0");setMinimum("0");setCost("");setPrice("");setOpen(false);router.refresh();
  }catch(error){setMessage(error instanceof Error?error.message:"Não foi possível salvar o produto.");}
  finally{setBusy(false);}
 }
 return <section className="product-create">
  <button className="primary-button product-toggle" type="button" onClick={()=>setOpen(!open)}><Plus size={16}/>{open?"Fechar cadastro":"Novo produto"}</button>
  {message&&<p className="form-message" role="status">{message}</p>}
  {open&&<form className="product-form" onSubmit={submit}>
   <div className="product-form-heading"><div><strong>Novo produto</strong><span>Cadastre o produto e sua primeira variação.</span></div></div>
   <div className="form-grid">
    <label>Nome do produto<input required minLength={2} maxLength={180} value={name} onChange={e=>setName(e.target.value)} placeholder="Ex.: Vestido midi"/></label>
    <label>Categoria<select value={category} onChange={e=>setCategory(e.target.value)}><option value="">Sem categoria</option>{categories.map(c=><option key={c.id} value={c.id}>{c.nome}</option>)}</select></label>
    <label className="wide-field">Descrição<input value={description} onChange={e=>setDescription(e.target.value)} placeholder="Detalhes do produto (opcional)"/></label>
    <label>Tamanho<input required value={size} onChange={e=>setSize(e.target.value)} placeholder="P, M, G ou Único"/></label>
    <label>Cor<input required value={color} onChange={e=>setColor(e.target.value)} placeholder="Preto, bege..."/></label>
    <label>Quantidade inicial<input type="number" min="0" step="1" required value={quantity} onChange={e=>setQuantity(e.target.value)}/></label>
    <label>Estoque mínimo<input type="number" min="0" step="1" required value={minimum} onChange={e=>setMinimum(e.target.value)}/></label>
    <label>Custo (R$)<input inputMode="decimal" required value={cost} onChange={e=>setCost(e.target.value)} placeholder="0,00"/></label>
    <label>Preço de venda (R$)<input inputMode="decimal" required value={price} onChange={e=>setPrice(e.target.value)} placeholder="0,00"/></label>
   </div>
   <div className="product-form-actions"><span>O SKU será gerado no banco. A entrada inicial de estoque será registrada no histórico.</span><button className="primary-button" type="submit" disabled={busy}><Save size={15}/>{busy?"Salvando...":"Salvar produto"}</button></div>
  </form>}
 </section>;
}
