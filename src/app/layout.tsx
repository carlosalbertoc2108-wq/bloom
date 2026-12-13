import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BLOOM MB | Gestão Comercial",
  description: "Sistema de gestão comercial da BLOOM MB.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
