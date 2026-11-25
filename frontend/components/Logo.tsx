import React from "react";

/**
 * Logo Cellou Store.
 *
 * EMPLACEMENT DU LOGO OFFICIEL : déposez votre fichier dans
 *   frontend/public/brand/logo.svg  (ou logo.png, fond transparent, 512 px min.)
 * puis remplacez le bloc <span> « monogramme » ci-dessous par :
 *   <img src="/brand/logo.svg" alt="Cellou Store" className="h-9 w-auto" />
 * En attendant, un logo texte aux couleurs de la marque est affiché.
 */
export default function Logo({ variant = "default" }: { variant?: "default" | "light" }) {
  const nameColor = variant === "light" ? "text-white" : "text-secondary dark:text-white";
  return (
    <span className="inline-flex items-center gap-2" aria-label="Cellou Store">
      <span
        aria-hidden="true"
        className="w-9 h-9 rounded-xl bg-primary text-white font-display font-extrabold text-sm flex items-center justify-center shadow-md shadow-primary/30"
      >
        CS
      </span>
      <span className="text-xl sm:text-2xl font-display font-extrabold tracking-tight leading-none">
        <span className={nameColor}>Cellou</span> <span className="text-primary">Store</span>
      </span>
    </span>
  );
}
