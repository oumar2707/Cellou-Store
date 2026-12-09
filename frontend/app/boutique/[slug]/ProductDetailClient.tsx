"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, ShoppingCart, CheckCircle, AlertTriangle, Check } from "lucide-react";

import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import WhatsAppButton from "../../../components/WhatsAppButton";
import WhatsAppIcon from "../../../components/WhatsAppIcon";
import { getProductBySlug, getProducts } from "../../../utils/api";
import { useCart } from "../../../components/CartContext";
import { useSiteSettings } from "../../../components/SiteSettingsContext";
import ProductReviews from "../../../components/ProductReviews";
import { STORE, whatsappHref } from "../../../utils/site";
import { useI18n, fmt } from "../../../components/LanguageContext";

/* eslint-disable @typescript-eslint/no-explicit-any */
const PLACEHOLDER_IMAGE = "/brand/product-placeholder.svg";

function variantLabel(v: any): string {
  return v?.name || [v?.attribute_name, v?.value].filter(Boolean).join(" : ");
}

export default function ProductDetailClient({ slug }: { slug: string }) {
  const { addToCart } = useCart();
  const site = useSiteSettings();
  const { t } = useI18n();

  const [product, setProduct] = useState<any | null>(null);
  const [similarProducts, setSimilarProducts] = useState<any[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [added, setAdded] = useState(false);


  useEffect(() => {
    async function loadProductData() {
      setLoading(true);
      try {
        const prod = await getProductBySlug(slug);
        if (prod) {
          setProduct(prod);
          // Première variante sélectionnée par défaut
          if (prod.variants && prod.variants.length > 0) {
            setSelectedVariant(prod.variants[0]);
          } else {
            setSelectedVariant(null);
          }
          
          // Produits similaires de la même catégorie
          const categorySlug = prod.category?.slug;
          const allProds = await getProducts({ category_slug: categorySlug });
          setSimilarProducts(allProds.filter((p: any) => p.id !== prod.id).slice(0, 4));
        } else {
          setProduct(null);
        }
      } catch (err) {
        console.error("Error loading product", err);
      } finally {
        setLoading(false);
      }
    }
    loadProductData();
  }, [slug]);

  if (loading) {
    return (
      <>
        <Header />
        <main className="flex-grow pt-28 pb-20 bg-background text-foreground flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-muted text-sm">{t.product.loading}</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Header />
        <main className="flex-grow pt-28 pb-20 bg-background text-foreground flex items-center justify-center">
          <div className="text-center space-y-6 max-w-md px-4">
            <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto" />
            <h1 className="text-2xl font-bold font-display">{t.product.notFound}</h1>
            <p className="text-muted text-sm leading-relaxed">
              {t.product.notFoundText}
            </p>
            <Link
              href="/boutique"
              className="inline-flex items-center space-x-2 bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-md hover:bg-primary-hover transition-all"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              <span>{t.product.backToShop}</span>
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Calculate current price based on selected variant
  const basePrice = product.price;
  const priceModifier = selectedVariant ? selectedVariant.price_modifier : 0;
  const currentPrice = basePrice + priceModifier;
  const currentSku = product.sku || "";
  // Le stock est géré au niveau du produit (c'est lui qui est vérifié à la commande)
  const currentStock: number = product.stock_quantity ?? 0;
  const inStock = currentStock > 0;

  const images: { image_url: string; alt?: string }[] = product.images && product.images.length > 0
    ? product.images.map((img: any) => ({
        image_url: img.url || img.image_url || PLACEHOLDER_IMAGE,
        alt: img.alt_text || product.name
      }))
    : [{ image_url: PLACEHOLDER_IMAGE, alt: product.name }];

  // Lien WhatsApp pré-rempli
  const variantText = selectedVariant ? ` (${variantLabel(selectedVariant)})` : "";
  const waMessage = fmt(t.whatsapp.orderMessage, {
    store: STORE.name,
    product: product.name,
    variant: variantText,
    sku: currentSku ? fmt(t.whatsapp.orderSkuLine, { sku: currentSku }) : "",
    price: currentPrice.toLocaleString("fr-FR"),
  });
  const waUrl = whatsappHref(site.whatsapp, waMessage);

  return (
    <>
      <Header />
      <main className="flex-grow pt-28 pb-20 bg-background text-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back button */}
          <Link
            href="/boutique"
            className="inline-flex items-center space-x-2 text-sm text-muted hover:text-primary mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{t.product.backToProducts}</span>
          </Link>

          {/* Product main row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
            {/* Gallery Frame */}
            <div className="space-y-4">
              <div className="aspect-square bg-card border border-border rounded-2xl overflow-hidden shadow-sm flex items-center justify-center">
                <img
                  src={images[activeImageIndex].image_url}
                  alt={images[activeImageIndex].alt || product.name}
                  width={800}
                  height={800}
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              
              {images.length > 1 && (
                <div className="grid grid-cols-4 gap-4">
                  {images.map((img: any, idx: number) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={fmt(t.product.viewImage, { n: idx + 1 })}
                      aria-pressed={activeImageIndex === idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`aspect-square bg-card border rounded-xl overflow-hidden transition-all ${
                        activeImageIndex === idx ? "border-primary ring-2 ring-primary/20" : "border-border hover:border-muted"
                      }`}
                    >
                      <img src={img.image_url} alt="" loading="lazy" decoding="async" width={160} height={160} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details column */}
            <div className="flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full">
                    {product.category?.name || t.product.catalog}
                  </span>
                  
                  {inStock ? (
                    <span className="flex items-center space-x-1 text-xs text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-md">
                      <CheckCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{currentStock <= 3 ? fmt(t.product.onlyLeft, { n: currentStock }) : t.product.inStock}</span>
                    </span>
                  ) : (
                    <span className="text-xs text-red-500 font-semibold bg-red-500/10 px-2.5 py-1 rounded-md">
                      {t.product.outOfStock}
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight">
                  {product.name}
                </h1>
                
                <div className="text-xs text-muted flex flex-wrap gap-x-6 gap-y-1">
                  {product.brand && <span>{t.product.brand} : <strong className="text-foreground">{product.brand}</strong></span>}
                  {currentSku && <span>{t.product.sku} : <strong className="text-foreground">{currentSku}</strong></span>}
                </div>

                <div className="py-4 border-y border-border">
                  <span className="text-2xl sm:text-3xl font-extrabold text-foreground">
                    {currentPrice.toLocaleString("fr-FR")} {product.currency}
                  </span>
                  {product.compare_at_price && product.compare_at_price > currentPrice && (
                    <span className="ms-3 text-sm text-muted line-through">
                      {product.compare_at_price.toLocaleString("fr-FR")} {product.currency}
                    </span>
                  )}
                </div>

                {/* Short description */}
                <p className="text-muted text-sm leading-relaxed">
                  {product.short_description}
                </p>

                {/* Choix de la variante */}
                {product.variants && product.variants.length > 0 && (
                  <div className="space-y-3 pt-2" role="radiogroup" aria-labelledby="variant-label">
                    <p id="variant-label" className="block text-xs font-bold uppercase text-foreground">
                      {t.product.chooseOption}
                    </p>
                    <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3">
                      {product.variants.map((v: any) => (
                        <button
                          key={v.id}
                          type="button"
                          role="radio"
                          aria-checked={selectedVariant?.id === v.id}
                          onClick={() => setSelectedVariant(v)}
                          className={`px-4 py-3 rounded-xl border text-sm font-semibold text-start transition-all flex flex-col justify-between ${
                            selectedVariant?.id === v.id
                              ? "border-primary bg-primary/5 text-primary"
                              : "border-border bg-card text-foreground/80 hover:border-muted"
                          }`}
                        >
                          <span>{variantLabel(v)}</span>
                          <span className="text-xs text-muted mt-1">
                            {v.price_modifier === 0
                              ? t.product.standardPrice
                              : `${v.price_modifier > 0 ? "+" : ""}${v.price_modifier.toLocaleString("fr-FR")} GNF`}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-6 border-t border-border">
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={() => {
                    addToCart(
                      product,
                      selectedVariant ? { ...selectedVariant, name: variantLabel(selectedVariant) } : null,
                      1
                    );
                    setAdded(true);
                    setTimeout(() => setAdded(false), 2000);
                  }}
                  className={`w-full flex items-center justify-center space-x-2 py-4 rounded-xl font-bold shadow-lg transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 ${
                    added
                      ? "bg-emerald-600 text-white shadow-emerald-500/20"
                      : "bg-primary hover:bg-primary-hover text-white shadow-primary/25"
                  }`}
                >
                  {added ? (
                    <>
                      <Check className="w-5 h-5 stroke-[3] animate-bounce" />
                      <span>{t.product.addedToCart}</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                      <span>{inStock ? t.product.addToCart : t.product.soldOut}</span>
                    </>
                  )}
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Link
                    href={`/contact?type=devis&product=${product.id}${selectedVariant ? `&variant=${selectedVariant.id}` : ""}`}
                    className="flex items-center justify-center space-x-2 border-2 border-primary/30 hover:border-primary text-primary hover:bg-primary/5 py-3.5 rounded-xl font-bold transition-all text-sm"
                  >
                    <FileText className="w-4 h-4" />
                    <span>{t.product.requestQuote}</span>
                  </Link>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center space-x-2 bg-[#25D366] hover:bg-[#20ba5a] text-white py-3.5 rounded-xl font-bold shadow-md shadow-green-500/10 transition-all text-sm"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>{t.product.orderWhatsapp}</span>
                  </a>
                </div>
              </div>

            </div>
          </div>

          {/* Description blocks */}
          <div className="mb-20">
            <h2 className="text-xl font-bold font-display pb-3 border-b border-border mb-6">
              {t.product.description}
            </h2>
            <div className="max-w-none text-muted text-sm leading-relaxed space-y-4 whitespace-pre-line">
              <p>{product.description || product.short_description || t.product.descriptionSoon}</p>
            </div>
            
            {/* Tech specifications grid */}
            <div className="bg-card border border-border rounded-2xl p-6 mt-10">
              <h3 className="font-bold text-sm mb-4">{t.product.specs}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3 text-sm">
                <div className="flex justify-between gap-4 py-2 border-b border-border">
                  <span className="text-muted">{t.product.brand}</span>
                  <span className="font-semibold text-foreground text-end">{product.brand || t.product.notSpecified}</span>
                </div>
                <div className="flex justify-between gap-4 py-2 border-b border-border">
                  <span className="text-muted">{t.product.category}</span>
                  <span className="font-semibold text-foreground text-end">{product.category?.name || "—"}</span>
                </div>
                <div className="flex justify-between gap-4 py-2 border-b border-border">
                  <span className="text-muted">{t.product.sku}</span>
                  <span className="font-semibold text-foreground text-end">{product.sku || "—"}</span>
                </div>
                <div className="flex justify-between gap-4 py-2 border-b border-border">
                  <span className="text-muted">{t.product.availability}</span>
                  <span className="font-semibold text-foreground text-end">
                    {inStock ? fmt(t.product.inStoreAt, { city: STORE.city }) : t.product.soldOutContact}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Avis clients */}
          <ProductReviews productId={product.id} productName={product.name} />

          {/* Similar Products */}
          {similarProducts.length > 0 && (
            <div>
              <h2 className="text-xl sm:text-2xl font-display font-extrabold tracking-tight mb-6 sm:mb-8">
                {t.product.similar}
              </h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-8">
                {similarProducts.map((prod) => {
                  const sImageUrl = prod.images?.[0]?.url || PLACEHOLDER_IMAGE;
                  const sWaMessage = fmt(t.whatsapp.interestedSiteMessage, { store: STORE.name, product: prod.name, price: prod.price.toLocaleString("fr-FR") });
                  const sWaUrl = whatsappHref(site.whatsapp, sWaMessage);

                  return (
                    <div
                      key={prod.id}
                      className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all group flex flex-col justify-between"
                    >
                      <div className="relative overflow-hidden aspect-square bg-background dark:bg-card">
                        <img
                          src={sImageUrl}
                          alt={prod.name}
                          loading="lazy"
                          decoding="async"
                          width={400}
                          height={400}
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                        />
                      </div>
                      <div className="p-3 sm:p-5 flex-grow flex flex-col justify-between">
                        <div>
                          <span className="text-xs text-muted block">{prod.brand}</span>
                          <h3 className="font-bold text-sm text-foreground mt-1 line-clamp-2 hover:text-primary transition-colors">
                            <Link href={`/boutique/${prod.slug}`}>{prod.name}</Link>
                          </h3>
                          <span className="text-base font-extrabold text-foreground mt-2 block">
                            {prod.price.toLocaleString("fr-FR")} {prod.currency}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 mt-4">
                          <Link
                            href={`/contact?type=devis&product=${prod.id}`}
                            className="flex items-center justify-center space-x-1 border border-border hover:border-primary text-foreground hover:text-primary py-2 rounded-xl text-xs font-semibold transition-all"
                          >
                            <FileText className="w-3 h-3" />
                            <span>{t.product.quote}</span>
                          </Link>
                          <a
                            href={sWaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center space-x-1 bg-[#25D366] text-white py-2 rounded-xl text-xs font-bold transition-all"
                          >
                            <WhatsAppIcon className="w-3 h-3" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
