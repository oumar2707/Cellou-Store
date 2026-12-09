"use client";

import React from "react";
import { useI18n, fmt } from "./LanguageContext";
import { Navigation } from "lucide-react";
import { STORE } from "../utils/site";

const { lat, lng } = STORE.geo;
// Adresse d'intégration Google Maps (sans clé API), zoom 17, en français
const EMBED_URL = `https://www.google.com/maps/embed?pb=!1m3!2m1!1s${lat},${lng}!6i17!3m1!1sfr!5m1!1sfr`;
export const DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

// Carte Google Maps centrée sur la boutique, avec un bouton « Itinéraire ».
export default function StoreMap({ className = "h-64" }: { className?: string }) {
  const { t } = useI18n();
  return (
    <div className={`relative overflow-hidden rounded-3xl border border-white/15 bg-white/5 shadow-xl ${className}`}>
      <iframe
        src={EMBED_URL}
        title={fmt(t.map.title, { store: STORE.name, address: STORE.address })}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="absolute inset-0 w-full h-full border-0"
      />
      <a
        href={DIRECTIONS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg transition-colors"
      >
        <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
        {t.map.directions}
      </a>
    </div>
  );
}
