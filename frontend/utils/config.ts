/**
 * Configuration centrale des URL.
 *
 * - NEXT_PUBLIC_API_URL : URL de l'API vue par le navigateur.
 *   En production derrière Nginx, utilisez "/api/v1" (même domaine que le site).
 *   ⚠️ Les variables NEXT_PUBLIC_* sont figées au moment du `next build`.
 * - INTERNAL_API_URL : URL de l'API vue par le serveur Next.js (sitemap, rendu serveur),
 *   par ex. "http://backend:8000/api/v1" dans Docker. Facultatif.
 * - NEXT_PUBLIC_SITE_URL : URL publique du site (sitemap, liens de partage).
 */
const DEFAULT_API_URL = "http://localhost:8000/api/v1";

const PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL;

export const API_BASE_URL: string =
  typeof window === "undefined"
    ? process.env.INTERNAL_API_URL || (PUBLIC_API_URL.startsWith("http") ? PUBLIC_API_URL : DEFAULT_API_URL)
    : PUBLIC_API_URL;

export const SITE_URL: string = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const RECAPTCHA_SITE_KEY: string = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "";
