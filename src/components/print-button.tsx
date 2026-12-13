"use client";

import { Download, Printer } from "lucide-react";

export function PrintButton({ label = "Baixar PDF" }: { label?: string }) {
  return <button type="button" className="primary-button no-print" onClick={() => window.print()}>
    <Download size={16} /> {label}
  </button>;
}
