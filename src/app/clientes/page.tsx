import { AppShell } from "@/components/app-shell";
import { CustomerForm } from "@/components/customer-form";
import { CustomerCreditLimit } from "@/components/customer-credit-limit";
import { createClient } from "@/lib/supabase/server";
import { Users } from "lucide-react";

export default async function CustomersPage() {
  const supabase = await createClient();
  const { data: customers, error } = await supabase
    .from("clientes")
    .select("id,nome,telefone,documento,email,endereco,limite_crediario_centavos,created_at")
    .order("nome");
  return <AppShell active="Clientes">
    <div className="page-heading"><div><div className="eyebrow">RELACIONAMENTO</div><h1>Clientes</h1><p>Cadastre e consulte os clientes da BLOOM MB.</p></div></div>
    <CustomerForm />
    {error && <div className="inline-warning">Não foi possível carregar os clientes: {error.message}</div>}
    <article className="panel" style={{ marginTop: 18 }}>
      <div className="panel-heading"><div><h3>Clientes cadastrados</h3><p>Base de clientes disponível para as vendas e crediários.</p></div><span className="subtle-tag">{customers?.length ?? 0} clientes</span></div>
      {customers?.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Nome</th><th>Telefone</th><th>CPF/CNPJ</th><th>E-mail</th><th>Endereço</th><th>Limite crediário (R$)</th></tr></thead><tbody>
        {customers.map(customer => <tr key={customer.id}><td><strong>{customer.nome}</strong></td><td>{customer.telefone || "—"}</td><td>{customer.documento || "—"}</td><td>{customer.email || "—"}</td><td>{customer.endereco || "—"}</td><td><CustomerCreditLimit customerId={customer.id} currentLimit={customer.limite_crediario_centavos} /></td></tr>)}
      </tbody></table></div> : <div className="empty-chart"><div className="empty-icon"><Users size={24} /></div><strong>Nenhum cliente cadastrado</strong><span>Use “Novo cliente” para começar sua base de clientes.</span></div>}
    </article>
  </AppShell>;
}
