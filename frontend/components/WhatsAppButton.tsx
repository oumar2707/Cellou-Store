"use client";

import React from "react";
import { useSiteSettings } from "./SiteSettingsContext";
import { STORE, whatsappHref } from "../utils/site";
import WhatsAppIcon from "./WhatsAppIcon";
import { useI18n, fmt } from "./LanguageContext";

// Bouton flottant WhatsApp : immobile au repos, il ne s'anime qu'au survol.
export default function WhatsAppButton() {
  const site = useSiteSettings();
  const { t } = useI18n();
  const whatsappUrl = whatsappHref(
    site.whatsapp,
    fmt(t.whatsapp.visitMessage, { store: STORE.name })
  );

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.whatsapp.buttonAria}
      className="group fixed bottom-4 end-4 sm:bottom-6 sm:end-6 z-50 flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#25D366] text-white shadow-lg shadow-black/20 ring-1 ring-black/5 transition-[transform,box-shadow,background-color] duration-300 ease-out hover:bg-[#1ebe5b] hover:-translate-y-1 hover:shadow-xl hover:shadow-[#25D366]/40 active:translate-y-0 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/40"
    >
      <WhatsAppIcon className="w-6 h-6 sm:w-7 sm:h-7 transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-12" />

      {/* Info-bulle qui glisse au survol */}
      <span
        aria-hidden="true"
        className="hidden sm:block absolute end-full me-3 whitespace-nowrap rounded-xl bg-secondary px-3 py-1.5 text-xs font-bold text-white shadow-lg opacity-0 translate-x-2 transition-all duration-300 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0"
      >
        {t.whatsapp.tooltip}
      </span>
    </a>
  );
}
