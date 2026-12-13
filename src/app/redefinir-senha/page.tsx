"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router=useRouter();
  const [password,setPassword]=useState("");
  const [confirm,setConfirm]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setMessage("");
    if(password.length<8){setMessage("A senha deve ter pelo menos 8 caracteres.");return;}
    if(password!==confirm){setMessage("As senhas não coincidem.");return;}
    setBusy(true);
    try{
      const supabase=createClient();
      const {error}=await supabase.auth.updateUser({password});
      if(error)throw error;
      setMessage("Senha atualizada. Você já pode entrar novamente.");
      setTimeout(()=>router.replace("/dashboard"),1200);
    }catch(error){setMessage(error instanceof Error?error.message:"Não foi possível atualizar a senha.");}
    finally{setBusy(false);}
  }
  return <main className="login-page"><section className="login-card">
    <div className="login-brand"><div className="brand-word">BLOOM <small>MB</small></div><div className="brand-subtitle">GESTÃO COMERCIAL</div></div>
    <div className="login-divider"/>
    <div className="login-intro"><span className="eyebrow">SEGURANÇA DA CONTA</span><h1>Nova senha</h1><p>Escolha uma senha nova para acessar o sistema.</p></div>
    <form className="login-form" onSubmit={submit}>
      <label htmlFor="new-password">Nova senha</label><div className="field-wrap"><LockKeyhole size={17}/><input id="new-password" type="password" minLength={8} autoComplete="new-password" required value={password} onChange={e=>setPassword(e.target.value)} /></div>
      <label htmlFor="confirm-password">Confirme a nova senha</label><div className="field-wrap"><LockKeyhole size={17}/><input id="confirm-password" type="password" minLength={8} autoComplete="new-password" required value={confirm} onChange={e=>setConfirm(e.target.value)} /></div>
      {message&&<div className="form-message" role="status">{message}</div>}
      <button className="primary-button" type="submit" disabled={busy}>{busy?"Salvando...":"Atualizar senha"}</button>
    </form>
  </section></main>;
}
