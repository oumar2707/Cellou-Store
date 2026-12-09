"use client";

import React, { useEffect, useRef, useState } from "react";
import { Languages, Check } from "lucide-react";
import { LANGS, useI18n } from "./LanguageContext";

/** Sélecteur de langue : menu déroulant (en-tête) ou rangée de boutons (menu mobile). */
export default function LanguageSwitcher({ variant = "dropdown" }: { variant?: "dropdown" | "inline" }) {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (variant === "inline") {
    return (
      <div role="group" aria-label={t.lang.label} className="grid grid-cols-3 gap-2">
        {LANGS.map((l) => (
          <button
            key={l.code}
            type="button"
            lang={l.code}
            onClick={() => setLang(l.code)}
            aria-pressed={lang === l.code}
            className={`px-3 py-2.5 rounded-xl text-sm font-bold border transition-colors ${
              lang === l.code
                ? "bg-primary text-white border-primary"
                : "bg-background text-foreground border-border hover:border-primary hover:text-primary"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
    );
  }

  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.lang.label}
        className="flex items-center gap-1.5 p-2.5 rounded-xl bg-foreground/5 text-foreground hover:bg-foreground/10 transition-colors text-xs font-bold"
      >
        <Languages className="w-4 h-4" aria-hidden="true" />
        <span>{current.short}</span>
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={t.lang.label}
          className="absolute end-0 mt-2 w-40 bg-card border border-border rounded-2xl shadow-xl py-2 z-50 animate-toast-in"
        >
          {LANGS.map((l) => (
            <li key={l.code} role="option" aria-selected={lang === l.code}>
              <button
                type="button"
                lang={l.code}
                onClick={() => {
                  setLang(l.code);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-2 text-sm transition-colors ${
                  lang === l.code ? "text-primary font-bold" : "text-foreground/80 hover:text-primary hover:bg-primary/5"
                }`}
              >
                <span>{l.label}</span>
                {lang === l.code && <Check className="w-4 h-4" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
