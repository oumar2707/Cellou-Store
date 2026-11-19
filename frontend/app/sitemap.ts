import { SITE_URL } from "../utils/config";
import { MetadataRoute } from "next";
import { getProducts, getServices, getBlogPosts } from "../utils/api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_URL;

  // Static routes
  const staticRoutes = [
    "",
    "/boutique",
    "/services",
    "/promotions",
    "/blog",
    "/faq",
    "/contact",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  let productRoutes: any[] = [];
  let serviceRoutes: any[] = [];
  let blogRoutes: any[] = [];

  try {
    const products = await getProducts();
    productRoutes = products.map((p: any) => ({
      url: `${baseUrl}/boutique/${p.slug}`,
      lastModified: new Date(p.updated_at || new Date()),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
  } catch (err) {
    console.error("Sitemap: Failed to load products", err);
  }

  try {
    const services = await getServices();
    serviceRoutes = services.map((s: any) => ({
      url: `${baseUrl}/services/${s.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
  } catch (err) {
    console.error("Sitemap: Failed to load services", err);
  }

  try {
    const posts = await getBlogPosts();
    blogRoutes = posts.map((b: any) => ({
      url: `${baseUrl}/blog/${b.slug}`,
      lastModified: new Date(b.published_at || new Date()),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    }));
  } catch (err) {
    console.error("Sitemap: Failed to load blog posts", err);
  }

  return [...staticRoutes, ...productRoutes, ...serviceRoutes, ...blogRoutes];
}
