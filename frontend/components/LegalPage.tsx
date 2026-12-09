import React from "react";
import Header from "./Header";
import Footer from "./Footer";
import WhatsAppButton from "./WhatsAppButton";

/** Mise en page commune aux pages légales (mentions légales, confidentialité). */
export default function LegalPage({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="flex-grow pt-28 pb-20 bg-background text-foreground">
        <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-sm leading-relaxed text-muted [&_h2]:text-foreground [&_h2]:font-display [&_h2]:font-bold [&_h2]:text-lg [&_h2]:pt-4 [&_strong]:text-foreground">
          {children}
        </article>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
