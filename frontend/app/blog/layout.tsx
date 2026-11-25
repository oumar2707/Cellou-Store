import type { Metadata } from "next";

export const metadata: Metadata = {
  // Le modèle s'applique aussi aux pages enfants (fiches produit / articles)
  title: { default: "Conseils et actualités", template: "%s | Cellou Store" },
  description: "Guides d'achat et conseils pour bien choisir votre smartphone, votre ordinateur et vos accessoires.",
  alternates: { canonical: "/blog" },
  openGraph: { title: "Conseils et actualités | Cellou Store", description: "Guides d'achat et conseils pour bien choisir votre smartphone, votre ordinateur et vos accessoires.", url: "/blog" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
