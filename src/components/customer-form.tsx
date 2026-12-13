"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Save, UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function CustomerForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [documento, setDocumento] = useState("");
  const [email, setEmail] = useState("");
  const [endereco, setEndereco] = useState("");
  const [observacoes, setObservacoes] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.from("clientes").insert({
        nome: nome.trim(),
        telefone: telefone.trim() || null,
        documento: documento.trim() || null,
        email: email.trim() || null,
        endereco: endereco.trim() || null,
        observacoes: observacoes.trim() || null,
      });
      if (error) throw error;
      setMessage("Cliente cadastrado com sucesso.");
      setNome(""); setTelefone(""); setDocumento(""); setEmail(""); setEndereco(""); setObservacoes("");
      setOpen(false);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível cadastrar o cliente.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="product-create">
    <button className="primary-button product-toggle" type="button" onClick={() => setOpen(!open)}>
      <UserPlus size={16} /> {open ? "Fechar cadastro" : "Novo cliente"}
    </button>
    {message && <p className="form-message" role="status">{message}</p>}
    {open && <form className="product-form" onSubmit={submit}>
      <div className="product-form-heading"><div><strong>Cadastro de cliente</strong><span>Guarde os dados para identificar compras e crediários.</span></div></div>
      <div className="form-grid">
        <label>Nome completo<input required minLength={2} maxLength={180} value={nome} onChange={e => setNome(e.target.value)} /></label>
        <label>Telefone / WhatsApp<input value={telefone} onChange={e => setTelefone(e.target.value)} placeholder="(00) 00000-0000" /></label>
        <label>CPF / CNPJ<input value={documento} onChange={e => setDocumento(e.target.value)} /></label>
        <label>E-mail<input type="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label className="wide-field">Endereço<input value={endereco} onChange={e => setEndereco(e.target.value)} /></label>
        <label className="wide-field">Observações<textarea rows={3} value={observacoes} onChange={e => setObservacoes(e.target.value)} /></label>
      </div>
      <div className="product-form-actions"><span>Os dados ficam vinculados ao cadastro da loja.</span><button className="primary-button" type="submit" disabled={busy}><Save size={15} />{busy ? "Salvando..." : "Salvar cliente"}</button></div>
    </form>}
  </section>;
}
