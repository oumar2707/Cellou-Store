import type { Metadata } from "next";

export const metadata: Metadata = {
  // Le modèle s'applique aussi aux pages enfants (fiches produit / articles)
  title: { default: "Boutique : smartphones, ordinateurs et accessoires", template: "%s | Cellou Store" },
  description: "Tout le catalogue Cellou Store : smartphones, ordinateurs et accessoires high-tech, prix en GNF, au Marché Central de Labé.",
  alternates: { canonical: "/boutique" },
  openGraph: { title: "Boutique : smartphones, ordinateurs et accessoires | Cellou Store", description: "Tout le catalogue Cellou Store : smartphones, ordinateurs et accessoires high-tech, prix en GNF, au Marché Central de Labé.", url: "/boutique" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
