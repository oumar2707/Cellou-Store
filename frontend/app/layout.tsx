import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import { ThemeProvider } from "../components/ThemeContext";
import { ToastProvider } from "../components/ToastContext";
import { AuthProvider } from "../components/AuthContext";
import { CartProvider } from "../components/CartContext";
import { WishlistProvider } from "../components/WishlistContext";
import { SiteSettingsProvider } from "../components/SiteSettingsContext";
import ChatAssistant from "../components/ChatAssistant";
import { SITE_URL } from "../utils/config";
import { STORE } from "../utils/site";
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
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${STORE.name} | Smartphones, ordinateurs & accessoires à ${STORE.city}`,
    template: `%s | ${STORE.name}`,
  },
  description: STORE.description,
  applicationName: STORE.name,
  keywords: [
    "Cellou Store", "Labé", "Guinée", "smartphone Labé", "téléphone Labé", "ordinateur portable",
    "accessoires téléphone", "Marché Central Labé", "boutique high-tech Guinée",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: `${STORE.name} — ${STORE.tagline}`,
    description: `${STORE.slogan} Smartphones, ordinateurs et accessoires au Marché Central de ${STORE.city}.`,
    url: "/",
    siteName: STORE.name,
    type: "website",
    locale: "fr_GN",
  },
  twitter: {
    card: "summary_large_image",
    title: `${STORE.name} — ${STORE.tagline}`,
    description: STORE.slogan,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0057ff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1f44" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${inter.variable} ${poppins.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Applique le thème choisi (ou celui du téléphone) avant l'affichage */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground transition-colors duration-300 font-sans">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-primary focus:text-white focus:px-4 focus:py-2 focus:rounded-lg"
        >
          Aller au contenu
        </a>
        <ThemeProvider>
          <ToastProvider>
            <SiteSettingsProvider>
              <AuthProvider>
                <CartProvider>
                  <WishlistProvider>
                    <div id="contenu" className="flex flex-col flex-grow">{children}</div>
                    <ChatAssistant />
                  </WishlistProvider>
                </CartProvider>
              </AuthProvider>
            </SiteSettingsProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
