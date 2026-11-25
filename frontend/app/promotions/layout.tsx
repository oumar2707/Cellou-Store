import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Promotions et bons plans",
  description: "Les offres du moment et les produits à prix réduit chez Cellou Store, à Labé.",
  alternates: { canonical: "/promotions" },
  openGraph: { title: "Promotions et bons plans | Cellou Store", description: "Les offres du moment et les produits à prix réduit chez Cellou Store, à Labé.", url: "/promotions" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
