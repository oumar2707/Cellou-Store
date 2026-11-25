import { API_BASE_URL } from "./config";
export { API_BASE_URL };

/**
 * Accès en lecture à l'API publique.
 *
 * Aucune donnée fictive n'est renvoyée : si l'API ne répond pas, les fonctions
 * renvoient une liste vide (ou null) et les pages affichent un état vide,
 * pour ne jamais montrer de faux produits ou de faux avis aux clients.
 */
async function fetchJson<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      next: { revalidate: 60 },
      // Côté serveur (métadonnées SEO, sitemap), on n'attend pas indéfiniment une API en veille
      signal: typeof window === "undefined" ? AbortSignal.timeout(8000) : undefined,
    });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function getCategories(): Promise<any[]> {
  return fetchJson<any[]>("/categories/", []);
}

export async function getProducts(filters?: { category_slug?: string; featured?: boolean }): Promise<any[]> {
  const params = new URLSearchParams();
  if (filters?.category_slug) params.append("category_slug", filters.category_slug);
  if (filters?.featured !== undefined) params.append("featured", String(filters.featured));
  const qs = params.toString();
  return fetchJson<any[]>(`/products/${qs ? `?${qs}` : ""}`, []);
}

export async function getProductBySlug(slug: string): Promise<any | null> {
  return fetchJson<any | null>(`/products/${encodeURIComponent(slug)}`, null);
}

export async function getServices(filters?: { featured?: boolean }): Promise<any[]> {
  return fetchJson<any[]>(filters?.featured ? "/services/featured" : "/services/", []);
}

export async function getServiceBySlug(slug: string): Promise<any | null> {
  return fetchJson<any | null>(`/services/${encodeURIComponent(slug)}`, null);
}

export async function getTestimonials(): Promise<any[]> {
  return fetchJson<any[]>("/testimonials/", []);
}

export async function getBlogPosts(): Promise<any[]> {
  return fetchJson<any[]>("/blog/posts", []);
}

export async function getBlogPostBySlug(slug: string): Promise<any | null> {
  return fetchJson<any | null>(`/blog/posts/${encodeURIComponent(slug)}`, null);
}

export async function getFAQ(): Promise<any[]> {
  return fetchJson<any[]>("/faq/", []);
}

export async function getSettings(): Promise<Record<string, string | null>> {
  return fetchJson<Record<string, string | null>>("/settings/", {});
}

export async function getProductReviews(productId: number): Promise<any[]> {
  return fetchJson<any[]>(`/reviews/product/${productId}`, []);
}

export async function getActiveBanners(): Promise<any[]> {
  return fetchJson<any[]>("/banners/", []);
}
/* eslint-enable @typescript-eslint/no-explicit-any */
