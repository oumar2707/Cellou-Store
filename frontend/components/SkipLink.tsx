"use client";

import { useI18n } from "./LanguageContext";

// Lien d'évitement (accessibilité clavier), traduit selon la langue choisie
export default function SkipLink() {
  const { t } = useI18n();
  return (
    <a
      href="#contenu"
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-[100] focus:bg-primary focus:text-white focus:px-4 focus:py-2 focus:rounded-lg"
    >
      {t.common.skipToContent}
    </a>
  );
}
