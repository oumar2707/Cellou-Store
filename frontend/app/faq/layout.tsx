import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Questions fréquentes",
  description: "Paiement, retrait en boutique, disponibilité : les réponses aux questions courantes sur Cellou Store.",
  alternates: { canonical: "/faq" },
  openGraph: { title: "Questions fréquentes | Cellou Store", description: "Paiement, retrait en boutique, disponibilité : les réponses aux questions courantes sur Cellou Store.", url: "/faq" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
