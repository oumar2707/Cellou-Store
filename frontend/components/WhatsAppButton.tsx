"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { useSiteSettings } from "./SiteSettingsContext";
import { STORE, whatsappHref } from "../utils/site";

export default function WhatsAppButton() {
  const site = useSiteSettings();
  const whatsappUrl = whatsappHref(
    site.whatsapp,
    `Bonjour ${STORE.name}, je visite votre site et j'aimerais avoir des informations.`
  );

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 flex items-center justify-center bg-[#25D366] text-white p-4 rounded-full shadow-2xl hover:bg-[#20ba5a] transition-all transform hover:scale-110 hover:-translate-y-1 active:scale-95 group focus:outline-none focus-visible:ring-4 focus-visible:ring-green-300"
      aria-label="Nous écrire sur WhatsApp"
    >
      {/* Pulse rings */}
      <span aria-hidden="true" className="absolute inset-0 rounded-full bg-[#25D366] opacity-40 animate-ping motion-reduce:animate-none group-hover:hidden"></span>
      <span aria-hidden="true" className="absolute inset-0 rounded-full border-2 border-white/20 scale-100 group-hover:scale-105 transition-transform duration-300"></span>

      {/* Tooltip */}
      <span aria-hidden="true" className="hidden sm:block absolute right-16 bg-secondary text-white text-xs font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap shadow-md border border-white/5">
        Besoin d&apos;aide ? Écrivez-nous !
      </span>

      <MessageCircle aria-hidden="true" className="w-6 h-6 shrink-0 relative z-10 fill-white" />
    </a>
  );
}
