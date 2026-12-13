import Link from "next/link";

export default function AccessDenied() {
  return <main className="login-page"><section className="login-card"><div className="login-brand"><div className="brand-word">BLOOM <small>MB</small></div><div className="brand-subtitle">GESTÃO COMERCIAL</div></div><h1>Acesso não autorizado</h1><p>Esta conta não está vinculada à proprietária cadastrada para este sistema.</p><Link className="primary-button link-button" href="/login">Voltar ao login</Link></section></main>;
}
