import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/app-shell";
import { DashboardView } from "@/components/dashboard-view";

function localDateParts() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const value = Object.fromEntries(parts.map(p => [p.type, p.value]));
  return { year: value.year, month: value.month, day: value.day };
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { year, month, day } = localDateParts();
  const start = `${year}-${month}-01`;
  const end = `${year}-${month}-${day}`;
  const [{ data: dashboard, error }, { data: firstDay }] = await Promise.all([
    supabase.rpc("bloom_dashboard", { p_inicio: start, p_fim: end }),
    supabase.rpc("bloom_inicio_operacao"),
  ]);
  return <AppShell active="Dashboard"><DashboardView dashboard={dashboard ?? null} period={{ start, end }} loadError={error?.message ?? null} operationStart={typeof firstDay === "string" ? firstDay : null}/></AppShell>;
}
