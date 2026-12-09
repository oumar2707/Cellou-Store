import type { Metadata, Viewport } from "next";
import { Inter, Poppins, Cairo } from "next/font/google";
import { ThemeProvider } from "../components/ThemeContext";
import { LanguageProvider } from "../components/LanguageContext";
import { ToastProvider } from "../components/ToastContext";
import { AuthProvider } from "../components/AuthContext";
import { CartProvider } from "../components/CartContext";
import { WishlistProvider } from "../components/WishlistContext";
import { SiteSettingsProvider } from "../components/SiteSettingsContext";
import ChatAssistant from "../components/ChatAssistant";
import SkipLink from "../components/SkipLink";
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

// Police de la version arabe du site
const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  preload: false,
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
      className={`${inter.variable} ${poppins.variable} ${cairo.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Applique le thème et la langue choisis avant l'affichage */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}var l=localStorage.getItem('lang');if((l==='en'||l==='ar')&&location.pathname.indexOf('/admin')!==0){document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr'}}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground transition-colors duration-300 font-sans">
        <ThemeProvider>
          <LanguageProvider>
            <SkipLink />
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
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
