import type { MetadataRoute } from "next";
import { getProducts, getBlogPosts } from "../utils/api";
import { SITE_URL } from "../utils/config";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_URL;

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/boutique",
    "/promotions",
    "/blog",
    "/faq",
    "/contact",
    "/mentions-legales",
    "/confidentialite",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/boutique" ? "daily" : "monthly",
    priority: route === "" ? 1.0 : route === "/boutique" ? 0.9 : 0.5,
  }));

  // En cas d'API indisponible, les fonctions renvoient des listes vides
  const [products, posts] = await Promise.all([getProducts(), getBlogPosts()]);

  const productRoutes: MetadataRoute.Sitemap = products.map((p: any) => ({
    url: `${baseUrl}/boutique/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const blogRoutes: MetadataRoute.Sitemap = posts.map((b: any) => ({
    url: `${baseUrl}/blog/${b.slug}`,
    lastModified: new Date(b.published_at || Date.now()),
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  return [...staticRoutes, ...productRoutes, ...blogRoutes];
}
