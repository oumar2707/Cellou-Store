import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import { ThemeProvider } from "../components/ThemeContext";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "AOD Mobile Connect & Tech - Smartphones, Réseaux & Services Informatiques",
  description: "Vente de smartphones, ordinateurs, accessoires et routeurs Wi-Fi à Conakry. Maintenance informatique logicielle et matérielle, configurations réseaux, développement web. Service rapide et professionnel en Guinée.",
  keywords: "AOD Mobile, Conakry, Guinée, vente de téléphones, ordinateurs portable, routeur wifi, maintenance informatique, installation Windows Linux, création site web",
  openGraph: {
    title: "AOD Mobile Connect & Tech",
    description: "Vente de smartphones, routeurs Wi-Fi et services informatiques à Conakry.",
    type: "website",
    locale: "fr_GN",
  }
};

import { AuthProvider } from "../components/AuthContext";
import { CartProvider } from "../components/CartContext";
import { WishlistProvider } from "../components/WishlistContext";
import AIChatbot from "../components/AIChatbot";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${inter.variable} ${poppins.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground transition-colors duration-300 font-sans">
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              <WishlistProvider>
                {children}
                <AIChatbot />
              </WishlistProvider>
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}


