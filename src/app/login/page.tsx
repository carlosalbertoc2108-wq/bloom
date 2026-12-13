"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Flower2, LockKeyhole, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const search = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [resetMode, setResetMode] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setMessage("");
    try {
      const supabase = createClient();
      if (resetMode) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/callback?next=/redefinir-senha` });
        if (error) throw error;
        setMessage("Se o e-mail estiver cadastrado, você receberá as instruções de recuperação.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.replace("/dashboard"); router.refresh();
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível concluir o acesso.");
    } finally { setLoading(false); }
  }

  return <main className="login-page"><section className="login-card">
    <div className="login-brand"><span className="brand-flower"><Flower2 size={26}/></span><div className="brand-word">BLOOM <small>MB</small></div><div className="brand-subtitle">GESTÃO COMERCIAL</div></div>
    <div className="login-divider"/>
    <div className="login-intro"><span className="eyebrow">ACESSO EXCLUSIVO</span><h1>{resetMode ? "Recuperar acesso" : "Bem-vinda de volta."}</h1><p>{resetMode ? "Informe seu e-mail para receber as instruções de recuperação." : "Entre para acompanhar sua loja com tranquilidade."}</p></div>
    <form onSubmit={submit} className="login-form"><label htmlFor="email">E-mail</label><div className="field-wrap"><Mail size={17}/><input id="email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="seu@email.com"/></div>
      {!resetMode && <><label htmlFor="password">Senha</label><div className="field-wrap"><LockKeyhole size={17}/><input id="password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Sua senha"/></div></>}
      {message && <div className="form-message" role="status">{message}</div>}
      {search.get("setup") && <div className="form-message">A configuração do sistema ainda está sendo finalizada. Tente novamente em instantes.</div>}
      <button className="primary-button" type="submit" disabled={loading}>{loading ? "Aguarde..." : resetMode ? "Enviar instruções" : "Entrar no sistema"}</button>
    </form>
    <button className="text-button" type="button" onClick={()=>{setResetMode(!resetMode);setMessage("");}}>{resetMode ? "Voltar para o login" : "Esqueci minha senha"}</button>
    <p className="login-footnote">Acesso restrito à proprietária da BLOOM MB.</p>
  </section></main>;
}
