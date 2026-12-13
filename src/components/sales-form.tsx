"use client";

import { FormEvent, useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BarcodeScanner } from "@/components/barcode-scanner";
import { createClient } from "@/lib/supabase/client";
import { Plus, ShoppingCart, Trash2, Wallet, CheckCircle2, FileText } from "lucide-react";

type SaleProduct = { id: number; productId: number; name: string; variation: string; sku: string; stock: number; price: number };
type Customer = { id: number; nome: string; limite_crediario_centavos: number; utilizado: number };
type CartLine = SaleProduct & { quantity: number };

function money(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
function toCents(value: string) {
  const n = Number(value.trim().replace(/\./g, "").replace(",", "."));
  if (!Number.isFinite(n) || n < 0) throw new Error("Informe um valor válido.");
  return Math.round(n * 100);
}

export function SalesForm({ products, customers, initialCashId }: { products: SaleProduct[]; customers: Customer[]; initialCashId: number | null }) {
  const router = useRouter();
  const [cashId, setCashId] = useState<number | null>(initialCashId);
  const [cashOpening, setCashOpening] = useState("0,00");
  const [code, setCode] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [method, setMethod] = useState("dinheiro");
  const [installments, setInstallments] = useState("1");
  const [firstDue, setFirstDue] = useState(new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [receiptId, setReceiptId] = useState<number | null>(null);
  const total = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);\n  const selectedCustomer = customers.find(c => String(c.id) === customerId);\n  const creditAvailable = selectedCustomer ? Math.max(0, selectedCustomer.limite_crediario_centavos - selectedCustomer.utilizado) : 0;

  function addByCode(raw: string) {
    const normalized = raw.trim().toUpperCase();
    if (!normalized) return;
    const product = products.find(item => item.sku.toUpperCase() === normalized);
    if (!product) { setMessage("Nenhum produto encontrado com esse SKU. Confira o código ou cadastre a variação."); return; }
    setCart(current => {
      const existing = current.find(item => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) { setMessage("Quantidade maior que o estoque disponível."); return current; }
        return current.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      if (product.stock < 1) { setMessage("Este produto está sem estoque."); return current; }
      return [...current, { ...product, quantity: 1 }];
    });
    setCode("");
    setMessage("");
  }

  const onDetected = useCallback((value: string) => addByCode(value), [products]);

  function changeQuantity(id: number, quantity: number) {
    const product = products.find(item => item.id === id);
    if (!product) return;
    setCart(current => current.map(item => item.id === id ? { ...item, quantity: Math.max(1, Math.min(product.stock, quantity || 1)) } : item));
  }

  async function openCash(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("bloom_operar_caixa", { p_chave: crypto.randomUUID(), p_dados: { acao: "abrir", valor: toCents(cashOpening) } });
      if (error) throw error;
      setCashId(Number(data.id));
      setMessage("Caixa aberto. Você já pode registrar vendas.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível abrir o caixa.");
    } finally { setBusy(false); }
  }

  async function finishSale(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cashId) { setMessage("Abra o caixa antes de vender."); return; }
    if (!cart.length) { setMessage("Adicione pelo menos um produto à venda."); return; }
    const isCredit = method === "crediario";
    if (isCredit && !customerId) { setMessage("Selecione o cliente para registrar o crediário."); return; }\n    if (isCredit && total > creditAvailable) { setMessage("A venda ultrapassa o limite disponível deste cliente."); return; }
    setBusy(true); setMessage(""); setSuccess(false);
    try {
      const supabase = createClient();
      const payments = isCredit ? [] : [{ metodo: method, valor: total }];
      const payload: Record<string, unknown> = {
        caixa_id: cashId,
        origem: "fisica",
        cliente_id: customerId || null,
        itens: cart.map(item => ({ variacao_id: item.id, quantidade: item.quantity, preco: item.price })),
        pagamentos: payments,
      };
      if (isCredit) {
        payload.parcelas = Number(installments);
        payload.primeiro_vencimento = firstDue;
      }
      const { data, error } = await supabase.rpc("bloom_finalizar_venda", { p_chave: crypto.randomUUID(), p_dados: payload });
      if (error) throw error;
      setSuccess(true);
      setMessage(`Venda #${data.id} concluída. Total: ${money(Number(data.total))}.${Number(data.crediario) > 0 ? ` Crediário gerado: ${money(Number(data.crediario))}.` : ""}`);
      setCart([]); setCustomerId(""); setMethod("dinheiro");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível concluir a venda.");
    } finally { setBusy(false); }
  }

  return <div className="sales-layout">
    {!cashId ? <article className="panel">
      <div className="panel-heading"><div><h3><Wallet size={18} /> Caixa fechado</h3><p>Para iniciar as vendas, abra o caixa e informe o saldo inicial em dinheiro.</p></div></div>
      <form className="product-form" onSubmit={openCash}>
        <div className="form-grid"><label>Saldo inicial (R$)<input required inputMode="decimal" value={cashOpening} onChange={e => setCashOpening(e.target.value)} /></label></div>
        <div className="product-form-actions"><span>O movimento será registrado no controle de caixa.</span><button className="primary-button" disabled={busy}>{busy ? "Abrindo..." : "Abrir caixa"}</button></div>
      </form>
    </article> : <form onSubmit={finishSale}>
      <article className="panel">
        <div className="panel-heading"><div><h3><ShoppingCart size={18} /> Adicionar produtos</h3><p>Leia o código de barras da etiqueta ou digite o SKU.</p></div><span className="subtle-tag">Caixa aberto #{cashId}</span></div>
        <BarcodeScanner onDetected={onDetected} />
        <div className="scan-entry">
          <label htmlFor="sku-entry">SKU / código de barras</label>
          <div className="scan-input-row"><input id="sku-entry" value={code} onChange={e => setCode(e.target.value)} placeholder="Aponte a câmera ou digite o código" onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addByCode(code); } }} /><button type="button" className="primary-button" onClick={() => addByCode(code)}><Plus size={16} /> Adicionar</button></div>
        </div>
        <div className="scan-entry"><label htmlFor="product-select">Ou escolha na lista</label><select id="product-select" defaultValue="" onChange={e => { if (e.target.value) addByCode(e.target.value); e.currentTarget.value = ""; }}><option value="">Selecionar produto...</option>{products.map(p => <option key={p.id} value={p.sku}>{p.name} · {p.variation} · {p.sku} · {money(p.price)}</option>)}</select></div>
      </article>
      <article className="panel" style={{ marginTop: 16 }}>
        <div className="panel-heading"><div><h3>Carrinho</h3><p>{cart.length} variação(ões) adicionada(s)</p></div></div>
        {cart.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Produto</th><th>SKU</th><th>Qtd.</th><th>Preço</th><th>Total</th><th></th></tr></thead><tbody>{cart.map(item => <tr key={item.id}><td><strong>{item.name}</strong><br/><small>{item.variation} · estoque {item.stock}</small></td><td>{item.sku}</td><td><input aria-label={`Quantidade de ${item.name}`} type="number" min="1" max={item.stock} value={item.quantity} onChange={e => changeQuantity(item.id, Number(e.target.value))} style={{ width: 68 }} /></td><td>{money(item.price)}</td><td>{money(item.price * item.quantity)}</td><td><button type="button" className="icon-button" aria-label="Remover item" onClick={() => setCart(current => current.filter(x => x.id !== item.id))}><Trash2 size={16}/></button></td></tr>)}</tbody></table></div> : <p className="muted-paragraph">Nenhum produto adicionado ainda.</p>}
        <div className="sales-total"><span>Total da venda</span><strong>{money(total)}</strong></div>
      </article>
      <article className="panel" style={{ marginTop: 16 }}>
        <div className="panel-heading"><div><h3>Pagamento</h3><p>Escolha o pagamento imediato ou registre no crediário.</p></div></div>
        <div className="form-grid">
          <label>Cliente (opcional para pagamento à vista)<select value={customerId} onChange={e => setCustomerId(e.target.value)}><option value="">Consumidor não identificado</option>{customers.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></label>
          <label>Forma de pagamento<select value={method} onChange={e => setMethod(e.target.value)}><option value="dinheiro">Dinheiro</option><option value="pix">Pix</option><option value="debito">Cartão de débito</option><option value="credito">Cartão de crédito</option><option value="crediario">Crediário da loja</option></select></label>
          {method === "crediario" && <><label>Número de parcelas<select value={installments} onChange={e => setInstallments(e.target.value)}>{Array.from({ length: 24 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}x</option>)}</select></label><label>Primeiro vencimento<input type="date" required value={firstDue} onChange={e => setFirstDue(e.target.value)} /></label></>}
        </div>
        {method === "crediario" && <div className="muted-paragraph"><p>Limite: {selectedCustomer ? money(selectedCustomer.limite_crediario_centavos) : money(0)} · Já utilizado: {selectedCustomer ? money(selectedCustomer.utilizado) : money(0)} · Disponível: {selectedCustomer ? money(creditAvailable) : "Selecione um cliente"}</p><p>O valor total será lançado no crediário em parcelas mensais iguais. O sistema não permitirá ultrapassar o limite.</p></div>}
        {message && <p className={success ? "form-message success-message" : "form-message"} role="status">{success && <CheckCircle2 size={16}/>} {message}</p>}
        {success && receiptId && <a className="primary-button no-print" href={`/vendas/\${receiptId}/comprovante`} target="_blank" rel="noreferrer"><FileText size={16}/> Baixar comprovante para troca</a>}
        <div className="product-form-actions"><span>O estoque será baixado automaticamente ao concluir a venda.</span><button className="primary-button" type="submit" disabled={busy || !cart.length}>{busy ? "Processando..." : method === "crediario" ? "Concluir e gerar crediário" : "Finalizar venda"}</button></div>
      </article>
    </form>}
    {message && !cashId && <p className="form-message" role="status">{message}</p>}
  </div>;
}
