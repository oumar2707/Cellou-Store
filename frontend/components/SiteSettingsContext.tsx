"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { API_BASE_URL } from "../utils/config";
import { DEFAULT_STORE_SETTINGS, SETTINGS_KEYS, StoreSettings } from "../utils/site";

const SiteSettingsContext = createContext<StoreSettings>(DEFAULT_STORE_SETTINGS);

/**
 * Charge les coordonnées enregistrées dans Admin > Paramètres.
 * En attendant (ou si l'API ne répond pas), les valeurs par défaut s'affichent.
 */
export function SiteSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/settings/`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Record<string, string | null> | null) => {
        if (!data || cancelled) return;
        const merged = { ...DEFAULT_STORE_SETTINGS };
        (Object.keys(SETTINGS_KEYS) as (keyof StoreSettings)[]).forEach((field) => {
          const value = data[SETTINGS_KEYS[field]];
          if (typeof value === "string" && value.trim()) merged[field] = value.trim();
        });
        setSettings(merged);
      })
      .catch(() => {
        /* valeurs par défaut conservées */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return <SiteSettingsContext.Provider value={settings}>{children}</SiteSettingsContext.Provider>;
}

export function useSiteSettings(): StoreSettings {
  return useContext(SiteSettingsContext);
}
