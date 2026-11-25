import type { Metadata } from "next";
import ProductDetailClient from "./ProductDetailClient";
import { getProductBySlug } from "../../../utils/api";
import { SITE_URL } from "../../../utils/config";
import { STORE } from "../../../utils/site";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Produit introuvable", robots: { index: false } };
  }
  const title = product.meta_title || product.name;
  const description =
    product.meta_description ||
    product.short_description ||
    `${product.name} disponible chez ${STORE.name} à ${STORE.city}.`;
  const image = product.images?.[0]?.url;
  return {
    title,
    description,
    alternates: { canonical: `/boutique/${slug}` },
    openGraph: {
      title: `${title} | ${STORE.name}`,
      description,
      url: `/boutique/${slug}`,
      type: "website",
      images: image ? [{ url: image, alt: product.name }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  const jsonLd = product
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.short_description || product.description || undefined,
        sku: product.sku || undefined,
        brand: product.brand ? { "@type": "Brand", name: product.brand } : undefined,
        // Les images du site (/products/...) doivent être en adresse complète pour Google
        image: (product.images || []).map((img: { url: string }) =>
          img.url.startsWith("/") ? `${SITE_URL}${img.url}` : img.url
        ),
        offers: {
          "@type": "Offer",
          url: `${SITE_URL}/boutique/${slug}`,
          priceCurrency: product.currency || "GNF",
          price: product.price,
          availability:
            (product.stock_quantity ?? 0) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          seller: { "@type": "Organization", name: STORE.name },
        },
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          // JSON.stringify échappe les guillemets ; on neutralise aussi "<" pour éviter toute fermeture de balise
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <ProductDetailClient slug={slug} />
    </>
  );
}
