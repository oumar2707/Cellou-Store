import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact et demande de devis",
  description: "Contactez Cellou Store : Marché Central de Labé, en face d'OraBank. Téléphone, WhatsApp, e-mail. Ouvert 7j/7.",
  alternates: { canonical: "/contact" },
  openGraph: { title: "Contact et demande de devis | Cellou Store", description: "Contactez Cellou Store : Marché Central de Labé, en face d'OraBank. Téléphone, WhatsApp, e-mail. Ouvert 7j/7.", url: "/contact" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
