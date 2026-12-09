"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import fr, { type Dict } from "../i18n/fr";
import en from "../i18n/en";
import ar from "../i18n/ar";

export type Lang = "fr" | "en" | "ar";

export const LANGS: { code: Lang; label: string; short: string }[] = [
  { code: "fr", label: "Français", short: "FR" },
  { code: "en", label: "English", short: "EN" },
  { code: "ar", label: "العربية", short: "ع" },
];

const DICTS: Record<Lang, Dict> = { fr, en, ar };

/** Locale utilisée pour les dates (chiffres latins en arabe, comme les prix). */
const DATE_LOCALES: Record<Lang, string> = { fr: "fr-FR", en: "en-GB", ar: "ar-u-nu-latn" };

type LanguageContextType = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Dict;
  dir: "ltr" | "rtl";
  dateLocale: string;
};

const LanguageContext = createContext<LanguageContextType>({
  lang: "fr",
  setLang: () => {},
  t: fr,
  dir: "ltr",
  dateLocale: DATE_LOCALES.fr,
});

function isLang(value: unknown): value is Lang {
  return value === "fr" || value === "en" || value === "ar";
}

function applyToDocument(lang: Lang) {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // Le serveur rend toujours le français ; la langue choisie est appliquée juste après le chargement.
  const [chosen, setLangState] = useState<Lang>("fr");
  // L'espace admin reste en français (et de gauche à droite), quelle que soit la langue choisie.
  const pathname = usePathname() || "";
  const lang: Lang = pathname.startsWith("/admin") ? "fr" : chosen;

  useEffect(() => {
    const saved = localStorage.getItem("lang");
    if (isLang(saved) && saved !== "fr") setLangState(saved);
  }, []);

  useEffect(() => {
    applyToDocument(lang);
  }, [lang]);

  const setLang = (next: Lang) => {
    setLangState(next);
    localStorage.setItem("lang", next);
  };

  return (
    <LanguageContext.Provider
      value={{ lang, setLang, t: DICTS[lang], dir: lang === "ar" ? "rtl" : "ltr", dateLocale: DATE_LOCALES[lang] }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useI18n() {
  return useContext(LanguageContext);
}

/** Remplace les {variables} d'un texte traduit : fmt("Bonjour {name}", { name: "Alpha" }). */
export function fmt(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (_, key: string) => (key in vars ? String(vars[key]) : `{${key}}`));
}
