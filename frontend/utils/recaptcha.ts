import { RECAPTCHA_SITE_KEY } from "./config";

type Grecaptcha = {
  ready: (cb: () => void) => void;
  execute: (siteKey: string, opts: { action: string }) => Promise<string>;
};

declare global {
  interface Window {
    grecaptcha?: Grecaptcha;
  }
}

let loader: Promise<Grecaptcha> | null = null;

function loadScript(): Promise<Grecaptcha> {
  if (loader) return loader;
  loader = new Promise((resolve, reject) => {
    if (window.grecaptcha) return resolve(window.grecaptcha);
    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(RECAPTCHA_SITE_KEY)}`;
    script.async = true;
    script.onload = () => (window.grecaptcha ? resolve(window.grecaptcha) : reject(new Error("reCAPTCHA indisponible")));
    script.onerror = () => {
      loader = null;
      reject(new Error("reCAPTCHA indisponible"));
    };
    document.head.appendChild(script);
  });
  return loader;
}

/**
 * Renvoie un jeton reCAPTCHA v3, ou null si aucune clé de site n'est configurée
 * (NEXT_PUBLIC_RECAPTCHA_SITE_KEY). Le serveur décide ensuite d'accepter ou non.
 */
export async function getRecaptchaToken(action: string): Promise<string | null> {
  if (!RECAPTCHA_SITE_KEY || typeof window === "undefined") return null;
  try {
    const g = await loadScript();
    await new Promise<void>((r) => g.ready(r));
    return await g.execute(RECAPTCHA_SITE_KEY, { action });
  } catch {
    return null;
  }
}
