import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mon compte",
  description: "Votre espace client Cellou Store.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
