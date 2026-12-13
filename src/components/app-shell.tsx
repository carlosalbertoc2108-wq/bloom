"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, LayoutDashboard, LogOut, Package, Wallet, Users, ScanBarcode } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const items = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Estoque", href: "/estoque", icon: Package },
  { label: "Vendas", href: "/vendas", icon: ScanBarcode },
  { label: "Clientes", href: "/clientes", icon: Users },
  { label: "Financeiro", href: "/financeiro", icon: Wallet },
  { label: "Crediários", href: "/crediarios", icon: CreditCard },
];

export function AppShell({ active, children }: { active: string; children: React.ReactNode }) {
  const router = useRouter();
  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut(); router.replace("/login"); router.refresh();
  }
  return <main className="shell"><aside className="sidebar">
    <Link href="/dashboard" className="brand-mark"><span className="flower">✿</span><span className="brand-name">BLOOM <small>MB</small></span><span className="brand-caption">GESTÃO COMERCIAL</span></Link>
    <div className="nav-label">MENU PRINCIPAL</div>
    <nav>{items.map(({label,href,icon:Icon})=><Link key={label} href={href} className={`nav-item ${active===label?"active":""}`}><Icon size={18} strokeWidth={1.7}/>{label}</Link>)}</nav>
    <div className="sidebar-bottom"><div className="profile-avatar">B</div><div><strong>BLOOM MB</strong><span>Área da proprietária</span></div><button className="logout-button" onClick={signOut} aria-label="Sair"><LogOut size={17}/></button></div>
  </aside><section className="content"><header className="topbar"><div className="breadcrumb">Visão geral <span>/</span> <strong>{active}</strong></div><div className="top-actions"><span className="secure-label">Acesso protegido</span></div></header>{children}<footer>B L O O M&nbsp; M B <span>Gestão com cuidado, em cada detalhe.</span></footer></section></main>;
}
