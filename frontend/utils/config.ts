// NEXT_PUBLIC_API_URL : API vue par le navigateur (fixée au build).
// INTERNAL_API_URL : API vue par le serveur Next.js (facultatif).
// NEXT_PUBLIC_SITE_URL : adresse publique du site.
const DEFAULT_API_URL = "http://localhost:8000/api/v1";

const PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL;

export const API_BASE_URL: string =
  typeof window === "undefined"
    ? process.env.INTERNAL_API_URL || (PUBLIC_API_URL.startsWith("http") ? PUBLIC_API_URL : DEFAULT_API_URL)
    : PUBLIC_API_URL;

export const SITE_URL: string = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const RECAPTCHA_SITE_KEY: string = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "";
