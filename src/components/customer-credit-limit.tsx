"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function CustomerCreditLimit({ customerId, currentLimit }: { customerId: number; currentLimit: number }) {
  const router = useRouter();
  const [value, setValue] = useState((currentLimit / 100).toFixed(2).replace(".", ","));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function save() {
    const parsed = Number(value.trim().replace(/\\./g, "").replace(",", "."));
    if (!Number.isFinite(parsed) || parsed < 0 || parsed * 100 > 2147483647) { setMessage("Valor inválido"); return; }
    setBusy(true); setMessage("");
    const { error } = await createClient().from("clientes").update({ limite_crediario_centavos: Math.round(parsed * 100) }).eq("id", customerId);
    setBusy(false);
    if (error) { setMessage(error.message); return; }
    setMessage("Salvo"); router.refresh();
  }
  return <div style={{ display: "flex", gap: 6, alignItems: "center", minWidth: 180 }}>
    <input aria-label="Limite do crediário em reais" inputMode="decimal" value={value} onChange={e => setValue(e.target.value)} style={{ width: 105 }} />
    <button type="button" className="icon-button" aria-label="Salvar limite" onClick={save} disabled={busy}><Save size={15}/></button>
    {message && <small role="status">{message}</small>}
  </div>;
}
