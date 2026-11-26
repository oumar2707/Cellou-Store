// Coordonnées par défaut de la boutique (modifiables dans Admin > Paramètres).
export const STORE = {
  name: "Cellou Store",
  slogan: "Achetez • Profitez • Restez Connecté !",
  tagline: "Le choix malin !",
  description:
    "Cellou Store, votre boutique de smartphones, ordinateurs et accessoires high-tech à Labé : produits authentiques, prix justes et conseils personnalisés.",
  city: "Labé",
  country: "Guinée",
  address: "Marché Central, en face d'OraBank, Labé, Guinée",
  phone: "+224 629 19 52 03",
  phoneSecondary: "+224 622 37 33 31",
  whatsapp: "+224629195203",
  telegram: "+224629195203",
  email: "dialoalphoumar021@gmail.com",
  hours: "Ouvert 7j/7",
  /** Position exacte de la boutique (Google Maps) */
  geo: { lat: 11.315982, lng: -12.276055 },
  domain: "celloustore.com",
} as const;

export type StoreSettings = {
  address: string;
  phone: string;
  phoneSecondary: string;
  whatsapp: string;
  telegram: string;
  email: string;
  hours: string;
};

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  address: STORE.address,
  phone: STORE.phone,
  phoneSecondary: STORE.phoneSecondary,
  whatsapp: STORE.whatsapp,
  telegram: STORE.telegram,
  email: STORE.email,
  hours: STORE.hours,
};

/** Correspondance entre les clés enregistrées par l'admin et les réglages du site. */
export const SETTINGS_KEYS: Record<keyof StoreSettings, string> = {
  address: "store_address",
  phone: "store_phone",
  phoneSecondary: "store_phone_secondary",
  whatsapp: "store_whatsapp",
  telegram: "store_telegram",
  email: "store_email",
  hours: "store_hours",
};

/** "+224 629 19 52 03" -> "+224629195203" (pour les liens tel:) */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** Lien Telegram vers un numéro : t.me/+224... */
export function telegramHref(number: string): string {
  return `https://t.me/+${number.replace(/\D/g, "")}`;
}

/** Lien WhatsApp : wa.me attend uniquement des chiffres, sans "+". */
export function whatsappHref(number: string, message?: string): string {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
