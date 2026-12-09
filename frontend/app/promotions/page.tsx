"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Tag, Calendar, ShoppingCart, Ticket, Flame } from "lucide-react";

import Header from "../../components/Header";
import Footer from "../../components/Footer";
import WhatsAppButton from "../../components/WhatsAppButton";
import WhatsAppIcon from "../../components/WhatsAppIcon";
import Pagination, { usePagination } from "../../components/Pagination";
import { useCart } from "../../components/CartContext";
import { useSiteSettings } from "../../components/SiteSettingsContext";
import { API_BASE_URL } from "../../utils/config";
import { getProducts } from "../../utils/api";
import { STORE, whatsappHref } from "../../utils/site";
import { useI18n, fmt } from "../../components/LanguageContext";

/* eslint-disable @typescript-eslint/no-explicit-any */
const PLACEHOLDER_IMAGE = "/brand/product-placeholder.svg";

export default function PromotionsPage() {
  const site = useSiteSettings();
  const { t, dateLocale } = useI18n();
  const { addToCart } = useCart();
  const [promotions, setPromotions] = useState<any[]>([]);
  const [discountedProducts, setDiscountedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const [promoRes, prods] = await Promise.all([
        fetch(`${API_BASE_URL}/promotions/`).then((r) => (r.ok ? r.json() : [])).catch(() => []),
        getProducts(),
      ]);
      setPromotions(Array.isArray(promoRes) ? promoRes : []);
      setDiscountedProducts(prods.filter((p: any) => p.compare_at_price && p.compare_at_price > p.price));
      setLoading(false);
    }
    loadData();
  }, []);

  const pager = usePagination(discountedProducts, 12);
  const nothing = !loading && promotions.length === 0 && discountedProducts.length === 0;

  return (
    <>
      <Header />
      <main className="flex-grow pt-24 pb-20 bg-background text-foreground">
        <section className="bg-gradient-to-br from-secondary to-[#0b2f7a] text-white py-12 sm:py-16">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
              <Flame className="w-3.5 h-3.5" aria-hidden="true" /> {t.store.tagline}
            </span>
            <h1 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight mt-3">{t.promotions.title}</h1>
            <p className="text-blue-100 mt-4 text-sm md:text-base leading-relaxed">
              {fmt(t.promotions.intro, { store: STORE.name, city: STORE.city })}
            </p>
          </div>
        </section>

        <section className="py-10 sm:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {/* Code promo : information */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-card border border-border rounded-2xl p-5">
              <span className="p-3 rounded-xl bg-primary/10 text-primary w-fit"><Ticket className="w-6 h-6" aria-hidden="true" /></span>
              <p className="text-sm text-muted flex-grow">
                {t.promotions.couponBefore} <strong className="text-foreground">{t.promotions.couponStrong}</strong> {t.promotions.couponAfter}
              </p>
              <Link href="/panier" className="shrink-0 inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-5 py-2.5 rounded-xl text-sm font-bold">
                <ShoppingCart className="w-4 h-4" aria-hidden="true" /> {t.promotions.myCart}
              </Link>
            </div>

            {loading && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6" aria-busy="true" aria-label={t.promotions.loading}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-64 bg-card border border-border rounded-2xl animate-pulse" />
                ))}
              </div>
            )}

            {nothing && (
              <div className="text-center bg-card border border-border rounded-2xl p-8 space-y-3">
                <p className="font-bold">{t.promotions.none}</p>
                <p className="text-sm text-muted">{t.promotions.noneText}</p>
                <a
                  href={whatsappHref(site.whatsapp, fmt(t.promotions.offersMessage, { store: STORE.name }))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-white px-5 py-2.5 rounded-xl text-sm font-bold"
                >
                  <WhatsAppIcon className="w-4 h-4" /> {t.promotions.writeUs}
                </a>
              </div>
            )}

            {/* Offres */}
            {promotions.length > 0 && (
              <div>
                <h2 className="text-xl sm:text-2xl font-display font-extrabold mb-6">{t.promotions.current}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                  {promotions.map((promo) => (
                    <article key={promo.id} className="bg-card border border-border rounded-2xl overflow-hidden flex flex-col">
                      {promo.banner_image && (
                        <img src={promo.banner_image} alt="" loading="lazy" decoding="async" className="w-full aspect-[16/7] object-cover" />
                      )}
                      <div className="p-5 space-y-3 flex-grow flex flex-col">
                        <div className="flex flex-wrap items-center gap-2">
                          {promo.discount_percent ? (
                            <span className="inline-flex items-center gap-1 bg-primary text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                              <Tag className="w-3 h-3" aria-hidden="true" /> -{promo.discount_percent}%
                            </span>
                          ) : promo.discount_amount ? (
                            <span className="inline-flex items-center gap-1 bg-primary text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                              <Tag className="w-3 h-3" aria-hidden="true" /> -{Number(promo.discount_amount).toLocaleString("fr-FR")} GNF
                            </span>
                          ) : null}
                          {promo.end_date && (
                            <span className="inline-flex items-center gap-1 text-xs text-muted">
                              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                              {fmt(t.promotions.until, { date: new Date(promo.end_date).toLocaleDateString(dateLocale) })}
                            </span>
                          )}
                        </div>
                        <h3 className="font-bold text-lg">{promo.title}</h3>
                        {promo.description && <p className="text-sm text-muted leading-relaxed flex-grow">{promo.description}</p>}
                        <a
                          href={whatsappHref(site.whatsapp, fmt(t.promotions.offerMessage, { store: STORE.name, offer: promo.title }))}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-white py-2.5 rounded-xl text-sm font-bold"
                        >
                          <WhatsAppIcon className="w-4 h-4" /> {t.promotions.enjoy}
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* Produits à prix réduit */}
            {discountedProducts.length > 0 && (
              <div id="prix-reduits" className="scroll-mt-28">
                <h2 className="text-xl sm:text-2xl font-display font-extrabold mb-6">{t.promotions.discounted}</h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                  {pager.pageItems.map((prod) => {
                    const savings = prod.compare_at_price - prod.price;
                    const out = (prod.stock_quantity ?? 0) <= 0;
                    return (
                      <article key={prod.id} className="bg-card border border-border rounded-2xl overflow-hidden flex flex-col">
                        <Link href={`/boutique/${prod.slug}`} className="relative block aspect-square bg-background">
                          <img
                            src={prod.images?.[0]?.url || PLACEHOLDER_IMAGE}
                            alt={prod.name}
                            loading="lazy"
                            decoding="async"
                            width={400}
                            height={400}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-2 start-2 bg-primary text-white text-[11px] font-bold px-2 py-1 rounded-lg">
                            -{savings.toLocaleString("fr-FR")} GNF
                          </span>
                        </Link>
                        <div className="p-3 sm:p-4 flex-grow flex flex-col justify-between gap-3">
                          <div>
                            <h3 className="font-bold text-sm line-clamp-2">
                              <Link href={`/boutique/${prod.slug}`} className="hover:text-primary">{prod.name}</Link>
                            </h3>
                            <p className="mt-2">
                              <span className="font-extrabold">{prod.price.toLocaleString("fr-FR")} {prod.currency}</span>
                              <span className="block text-xs text-muted line-through">
                                {prod.compare_at_price.toLocaleString("fr-FR")} {prod.currency}
                              </span>
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={out}
                            onClick={() => addToCart(prod)}
                            className="w-full inline-flex items-center justify-center gap-1.5 bg-primary hover:bg-primary-hover text-white py-2.5 rounded-xl text-xs font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                            {out ? t.promotions.soldOut : t.promotions.addToCart}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
                <Pagination
                  page={pager.page}
                  pageCount={pager.pageCount}
                  onPageChange={pager.setPage}
                  scrollTargetId="prix-reduits"
                  total={pager.total}
                  from={pager.from}
                  to={pager.to}
                />
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
