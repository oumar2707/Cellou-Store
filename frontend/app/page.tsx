"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Smartphone,
  Laptop,
  Headphones,
  Wifi,
  Watch,
  Glasses,
  Backpack,
  Shirt,
  ChevronRight,
  ShieldCheck,
  Clock,
  ArrowRight,
  Star,
  MapPin,
  ShoppingBag,
  ShoppingCart,
  Phone,
  Tag,
  BadgePercent,
  HeartHandshake,
  Sparkles,
} from "lucide-react";

import Header from "../components/Header";
import Footer from "../components/Footer";
import WhatsAppButton from "../components/WhatsAppButton";
import WhatsAppIcon from "../components/WhatsAppIcon";
import TelegramIcon from "../components/TelegramIcon";
import StoreMap from "../components/StoreMap";
import Pagination, { usePagination } from "../components/Pagination";
import { useSiteSettings } from "../components/SiteSettingsContext";
import { useCart } from "../components/CartContext";
import { getActiveBanners, getCategories, getProducts, getTestimonials } from "../utils/api";
import { STORE, telHref, telegramHref, whatsappHref } from "../utils/site";

/* eslint-disable @typescript-eslint/no-explicit-any */
const PLACEHOLDER_IMAGE = "/brand/product-placeholder.svg";

/** Photos haute résolution (Unsplash, licence libre) */
const hd = (id: string, w = 1920) => `https://images.unsplash.com/photo-${id}?w=${w}&auto=format&fit=crop&q=80`;
/** Plusieurs tailles : le navigateur choisit selon l'écran (économise les données mobiles) */
const srcSetOf = (src: string) =>
  [640, 1080, 1600, 2400].map((w) => `${src.replace(/w=\d+/, `w=${w}`)} ${w}w`).join(", ");

const HERO_SLIDES = [
  { src: hd("1512499617640-c74ae3a79d37"), alt: "Smartphone allumé sur fond de néons bleus" },
  { src: hd("1491933382434-500287f9b54b"), alt: "Smartphone, montre connectée et ordinateur" },
  { src: hd("1619134778706-7015533a6150"), alt: "Montre homme au cadran bleu" },
  { src: hd("1572635196237-14b3f281503f"), alt: "Lunettes de soleil noires" },
  { src: hd("1610945265064-0e34e5519bbf"), alt: "Smartphone Samsung Galaxy" },
  { src: hd("1517336714731-489689fd1ca8"), alt: "Ordinateur portable éclairé" },
];

/** Photo et icône de chaque rayon */
function categoryVisual(slug: string) {
  const s = slug.toLowerCase();
  if (s.includes("montre")) return { Icon: Watch, img: hd("1619134778706-7015533a6150", 800) };
  if (s.includes("lunette")) return { Icon: Glasses, img: hd("1511499767150-a48a237f0083", 800) };
  if (s.includes("casquette")) return { Icon: Shirt, img: hd("1521369909029-2afed882baee", 800) };
  if (s.includes("sac")) return { Icon: Backpack, img: hd("1553062407-98eeb64c6a62", 800) };
  if (s.includes("ordinateur")) return { Icon: Laptop, img: hd("1517336714731-489689fd1ca8", 800) };
  if (s.includes("routeur") || s.includes("wifi") || s.includes("wi-fi")) return { Icon: Wifi, img: hd("1544197150-b99a580bb7a8", 800) };
  if (s.includes("accessoire")) return { Icon: Headphones, img: hd("1606220588913-b3aacb4d2f46", 800) };
  return { Icon: Smartphone, img: hd("1598327105666-5b89351aff97", 800) };
}

const NEW_SHELVES = ["montres", "lunettes", "casquettes", "sacs-et-divers"];

const STRENGTHS = [
  { Icon: ShieldCheck, title: "Qualité garantie", text: "Des produits vérifiés avant chaque vente." },
  { Icon: BadgePercent, title: "Prix abordables", text: "Les meilleurs prix du Marché Central." },
  { Icon: HeartHandshake, title: "Accueil chaleureux", text: "Une équipe à votre écoute, 7 jours sur 7." },
  { Icon: Headphones, title: "Service professionnel", text: "Conseils et assistance avant et après l'achat." },
];

/** Apparition douce au défilement */
const reveal = {
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, ease: "easeOut" as const },
};

function ProductCard({ prod, index = 0, compact = false }: { prod: any; index?: number; compact?: boolean }) {
  const site = useSiteSettings();
  const { addToCart } = useCart();
  const imageUrl = prod.images?.[0]?.url || PLACEHOLDER_IMAGE;
  const discounted = prod.compare_at_price && prod.compare_at_price > prod.price;
  const out = (prod.stock_quantity ?? 0) <= 0;
  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: (index % 4) * 0.08 }}
      whileHover={{ y: -8 }}
      className={`group bg-card border border-border rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-primary/15 hover:border-primary/30 transition-[box-shadow,border-color] duration-300 flex flex-col ${compact ? "w-56 sm:w-64 shrink-0" : ""}`}
    >
      <Link href={`/boutique/${prod.slug}`} className="relative block aspect-square overflow-hidden bg-background">
        <img
          src={imageUrl}
          alt={prod.name}
          loading="lazy"
          decoding="async"
          width={500}
          height={500}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-secondary/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        {discounted && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-primary text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-lg">
            <Tag className="w-3 h-3" aria-hidden="true" /> Promo
          </span>
        )}
        {prod.category?.name && (
          <span className="absolute top-3 right-3 bg-white/90 dark:bg-secondary/90 text-foreground text-[10px] font-bold px-2.5 py-1 rounded-full backdrop-blur">
            {prod.category.name}
          </span>
        )}
      </Link>
      <div className="p-3 sm:p-4 flex-grow flex flex-col justify-between gap-3">
        <div>
          {prod.brand && <span className="text-[11px] text-muted block">{prod.brand}</span>}
          <h3 className="font-bold text-sm sm:text-base text-foreground line-clamp-2 group-hover:text-primary transition-colors">
            <Link href={`/boutique/${prod.slug}`}>{prod.name}</Link>
          </h3>
          <p className="mt-1.5">
            <span className="text-base sm:text-lg font-extrabold text-foreground">
              {prod.price.toLocaleString("fr-FR")} {prod.currency}
            </span>
            {discounted && (
              <span className="ml-2 text-xs text-muted line-through">
                {prod.compare_at_price.toLocaleString("fr-FR")}
              </span>
            )}
          </p>
        </div>
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <button
            type="button"
            disabled={out}
            onClick={() => addToCart(prod)}
            className="inline-flex items-center justify-center gap-1.5 bg-primary hover:bg-primary-hover text-white py-2.5 rounded-xl text-xs font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
            {out ? "Épuisé" : "Ajouter"}
          </button>
          <a
            href={whatsappHref(site.whatsapp, `Bonjour ${STORE.name}, je suis intéressé(e) par « ${prod.name} » (${prod.price.toLocaleString("fr-FR")} GNF).`)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Commander ${prod.name} sur WhatsApp`}
            className="inline-flex items-center justify-center w-10 bg-[#25D366] hover:bg-[#1ebe5b] text-white rounded-xl transition-colors"
          >
            <WhatsAppIcon className="w-[18px] h-[18px]" />
          </a>
        </div>
      </div>
    </motion.article>
  );
}

export default function Home() {
  const site = useSiteSettings();
  const reduceMotion = useReducedMotion();
  const [slide, setSlide] = useState(0);
  const [featured, setFeatured] = useState<any[]>([]);
  const [arrivals, setArrivals] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [banners, setBanners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Diaporama du haut de page
  useEffect(() => {
    if (reduceMotion) return;
    const timer = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 6000);
    return () => clearInterval(timer);
  }, [reduceMotion]);

  useEffect(() => {
    async function loadData() {
      const [all, featuredList, cats, testData, bannerData] = await Promise.all([
        getProducts(),
        getProducts({ featured: true }),
        getCategories(),
        getTestimonials(),
        getActiveBanners(),
      ]);
      // Nouveautés : rayons des affiches, photos de la boutique en premier
      const newOnes = all
        .filter((p: any) => NEW_SHELVES.includes(p.category?.slug))
        .sort((a: any, b: any) => {
          const local = (p: any) => (p.images?.[0]?.url || "").startsWith("/products/") ? 0 : 1;
          return local(a) - local(b) || b.id - a.id;
        });
      setArrivals(newOnes);
      setFeatured(featuredList.length > 0 ? featuredList : all);
      setCategories(cats);
      setTestimonials(testData);
      setBanners(bannerData.filter((b: any) => !b.position || b.position === "hero"));
      setLoading(false);
    }
    loadData();
  }, []);

  const floatingCards = arrivals.slice(0, 3);
  const homeProducts = usePagination(arrivals.length > 0 ? arrivals : featured, 8);

  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "ElectronicsStore",
    name: STORE.name,
    slogan: STORE.slogan,
    telephone: site.phone.replace(/\s/g, ""),
    email: site.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Marché Central, en face d'OraBank",
      addressLocality: STORE.city,
      addressCountry: "GN",
    },
    geo: { "@type": "GeoCoordinates", latitude: STORE.geo.lat, longitude: STORE.geo.lng },
    hasMap: `https://www.google.com/maps?q=${STORE.geo.lat},${STORE.geo.lng}`,
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    },
    currenciesAccepted: "GNF",
  };

  const shelfNames = categories.length > 0
    ? categories.map((c: any) => c.name)
    : ["Téléphones", "Accessoires", "Montres", "Lunettes", "Casquettes", "Sacs & Divers"];

  return (
    <>
      <Header />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd).replace(/</g, "\\u003c") }}
      />

      <main className="flex-grow pt-20 overflow-x-hidden">
        {/* ================= HERO : diaporama en arrière-plan ================= */}
        <section className="relative isolate overflow-hidden min-h-[82vh] lg:min-h-[88vh] flex items-center text-white bg-secondary">
          {HERO_SLIDES.map((s, i) => (
            <div
              key={s.src}
              aria-hidden={i !== slide}
              className={`absolute inset-0 -z-20 transition-opacity duration-[1500ms] ease-in-out ${i === slide ? "opacity-100" : "opacity-0"}`}
            >
              <img
                src={s.src}
                srcSet={srcSetOf(s.src)}
                sizes="100vw"
                alt={s.alt}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "low"}
                decoding="async"
                className={`w-full h-full object-cover ${i === slide && !reduceMotion ? "animate-kenburns" : ""}`}
              />
            </div>
          ))}
          {/* Voile bleu marine pour la lisibilité du texte */}
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-secondary via-secondary/85 to-secondary/30" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-secondary/80 via-transparent to-transparent" />
          <div aria-hidden="true" className="absolute -top-32 -left-32 w-96 h-96 bg-primary/40 rounded-full blur-3xl -z-10 animate-float-slow" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-14 sm:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-10 items-center">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="space-y-6 text-center lg:text-left"
              >
                <span className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase">
                  <MapPin className="w-3.5 h-3.5 text-accent" aria-hidden="true" /> Votre boutique de confiance à {STORE.city}
                </span>
                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-extrabold tracking-tight leading-[1.05]">
                  Cellou <span className="text-accent">Store</span>
                  <span className="block mt-3 text-2xl sm:text-3xl lg:text-4xl bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-100 to-accent">
                    {STORE.slogan}
                  </span>
                </h1>
                <p className="text-blue-100 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed">
                  Téléphones, accessoires, montres, lunettes, casquettes et sacs au Marché Central, en face d&apos;OraBank.
                  <strong className="text-white"> Le meilleur choix, près de chez vous !</strong>
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-2">
                  <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }} className="w-full sm:w-auto">
                    <Link
                      href="/boutique"
                      className="w-full inline-flex items-center justify-center gap-2 bg-primary text-white hover:bg-primary-hover px-8 py-4 rounded-2xl font-bold shadow-xl shadow-primary/40 transition-colors"
                    >
                      <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                      Voir la boutique
                    </Link>
                  </motion.div>
                </div>

                <ul className="flex flex-wrap justify-center lg:justify-start gap-3 pt-4 text-sm">
                  {["Ouvert 7j/7", "Prix en GNF", "Retrait gratuit en boutique"].map((t) => (
                    <li key={t} className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-md border border-white/15 rounded-full px-3.5 py-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-accent" aria-hidden="true" /> {t}
                    </li>
                  ))}
                </ul>
              </motion.div>

              {/* Cartes produits flottantes */}
              <div className="hidden lg:block relative h-[460px]" aria-hidden={floatingCards.length === 0}>
                {floatingCards.map((p: any, i: number) => {
                  const pos = ["top-0 right-10 w-56", "top-40 left-0 w-52", "bottom-0 right-0 w-48"][i];
                  return (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.6, delay: 0.3 + i * 0.15 }}
                      className={`absolute ${pos}`}
                    >
                      <Link
                        href={`/boutique/${p.slug}`}
                        className="block bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-3 shadow-2xl transition-[transform,background-color] duration-300 hover:bg-white/20 hover:-translate-y-1"
                      >
                        <img
                          src={p.images?.[0]?.url || PLACEHOLDER_IMAGE}
                          alt={p.name}
                          className="w-full aspect-square object-cover rounded-2xl"
                        />
                        <p className="mt-2 text-sm font-bold line-clamp-1">{p.name}</p>
                        <p className="text-accent text-sm font-extrabold">{p.price.toLocaleString("fr-FR")} GNF</p>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Indicateurs du diaporama */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2" role="tablist" aria-label="Images du diaporama">
            {HERO_SLIDES.map((s, i) => (
              <button
                key={s.src}
                type="button"
                role="tab"
                aria-selected={i === slide}
                aria-label={`Image ${i + 1} : ${s.alt}`}
                onClick={() => setSlide(i)}
                className={`h-2 rounded-full transition-all duration-500 ${i === slide ? "w-8 bg-accent" : "w-2 bg-white/50 hover:bg-white"}`}
              />
            ))}
          </div>
        </section>

        {/* ================= Bandeau défilant des rayons ================= */}
        <div className="bg-primary text-white py-3 overflow-hidden pause-on-hover" aria-label="Nos rayons">
          <div className="flex w-max animate-marquee">
            {[0, 1].map((dup) => (
              <ul key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
                {[...shelfNames, ...shelfNames].map((name, i) => (
                  <li key={`${dup}-${i}`} className="flex items-center gap-4 px-4 text-sm font-bold uppercase tracking-wider whitespace-nowrap">
                    {name}
                    <Star className="w-3.5 h-3.5 fill-white/80 text-white/80" aria-hidden="true" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        {/* ================= Bannières de l'admin ================= */}
        {banners.length > 0 && (
          <section aria-label="Offres du moment" className="pt-10 bg-background">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              {banners.slice(0, 2).map((b) => {
                const content = (
                  <motion.div {...reveal} whileHover={{ y: -6 }} className="relative overflow-hidden rounded-3xl border border-border aspect-[16/7] bg-secondary">
                    <img src={b.image_url} alt={b.title} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                    <span className="absolute bottom-3 left-3 bg-secondary/85 text-white text-sm font-bold px-3 py-1.5 rounded-xl">
                      {b.title}
                    </span>
                  </motion.div>
                );
                return b.target_url ? (
                  <Link key={b.id} href={b.target_url}>{content}</Link>
                ) : (
                  <div key={b.id}>{content}</div>
                );
              })}
            </div>
          </section>
        )}

        {/* ================= Nos atouts ================= */}
        <section className="py-12 sm:py-16 bg-background">
          <ul className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {STRENGTHS.map(({ Icon, title, text }, i) => (
              <motion.li
                key={title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -6 }}
                className="bg-card border border-border rounded-3xl p-4 sm:p-6 shadow-sm hover:shadow-xl hover:shadow-primary/10 transition-shadow"
              >
                <span className="inline-flex p-3 rounded-2xl bg-primary/10 text-primary">
                  <Icon className="w-6 h-6" aria-hidden="true" />
                </span>
                <h2 className="font-bold text-sm sm:text-base mt-4">{title}</h2>
                <p className="text-muted text-xs sm:text-sm mt-1 leading-relaxed">{text}</p>
              </motion.li>
            ))}
          </ul>
        </section>

        {/* ================= Rayons en images ================= */}
        {categories.length > 0 && (
          <section className="pb-14 sm:pb-20 bg-background">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div {...reveal} className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
                <div>
                  <p className="text-primary text-sm font-bold tracking-wider uppercase">Nos rayons</p>
                  <h2 className="text-2xl sm:text-4xl font-display font-extrabold tracking-tight mt-2">
                    Que recherchez-vous aujourd&apos;hui ?
                  </h2>
                </div>
                <Link href="/boutique" className="flex items-center text-primary text-sm font-bold hover:underline">
                  Tout le catalogue <ArrowRight className="w-4 h-4 ml-1" aria-hidden="true" />
                </Link>
              </motion.div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                {categories.slice(0, 8).map((cat: any, i: number) => {
                  const { Icon, img } = categoryVisual(cat.slug);
                  return (
                    <motion.div
                      key={cat.slug}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{ duration: 0.5, delay: (i % 4) * 0.08 }}
                      whileHover={{ y: -8 }}
                    >
                      <Link
                        href={`/boutique?category=${cat.slug}`}
                        className="group relative block aspect-[4/5] sm:aspect-[4/3] overflow-hidden rounded-3xl shadow-md hover:shadow-2xl hover:shadow-primary/20 transition-shadow"
                      >
                        <img
                          src={cat.image_url || img}
                          srcSet={cat.image_url ? undefined : srcSetOf(img)}
                          sizes="(min-width: 1024px) 25vw, 50vw"
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                        />
                        <span className="absolute inset-0 bg-gradient-to-t from-secondary via-secondary/50 to-transparent" />
                        <span className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white">
                          <span className="inline-flex p-2 rounded-xl bg-white/15 backdrop-blur-md mb-2">
                            <Icon className="w-5 h-5" aria-hidden="true" />
                          </span>
                          <span className="block font-display font-bold text-base sm:text-xl leading-tight">{cat.name}</span>
                          <span className="mt-1 inline-flex items-center text-xs font-semibold text-blue-100 group-hover:text-white">
                            Découvrir <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                          </span>
                        </span>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ================= Nouveautés en boutique ================= */}
        <section id="nouveautes" className="py-14 sm:py-20 bg-card border-y border-border scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div {...reveal} className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8 sm:mb-10">
              <div>
                <p className="inline-flex items-center gap-1.5 text-primary text-sm font-bold tracking-wider uppercase">
                  <Sparkles className="w-4 h-4" aria-hidden="true" /> Nouveautés
                </p>
                <h2 className="text-2xl sm:text-4xl font-display font-extrabold tracking-tight mt-2">Nouveaux arrivages en boutique</h2>
                <p className="text-muted text-sm mt-2">Montres, lunettes, casquettes et sacs arrivés récemment en boutique.</p>
              </div>
              <Link href="/boutique" className="flex items-center text-primary text-sm font-bold hover:underline">
                Voir toute la boutique <ArrowRight className="w-4 h-4 ml-1" aria-hidden="true" />
              </Link>
            </motion.div>

            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6" aria-busy="true" aria-label="Chargement des produits">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div key={idx} className="aspect-[3/4] rounded-3xl bg-background border border-border animate-pulse" />
                ))}
              </div>
            ) : arrivals.length === 0 && featured.length === 0 ? (
              <div className="text-center bg-background border border-border rounded-3xl p-8 space-y-3">
                <p className="font-bold">Le catalogue est momentanément indisponible.</p>
                <p className="text-sm text-muted">Réessayez dans un instant, ou contactez-nous directement :</p>
                <a href={telHref(site.phone)} className="inline-flex items-center gap-2 text-primary font-bold">
                  <Phone className="w-4 h-4" aria-hidden="true" /> {site.phone}
                </a>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                  {homeProducts.pageItems.map((prod, i) => (
                    <ProductCard key={prod.id} prod={prod} index={i} />
                  ))}
                </div>
                <Pagination
                  page={homeProducts.page}
                  pageCount={homeProducts.pageCount}
                  onPageChange={homeProducts.setPage}
                  scrollTargetId="nouveautes"
                  total={homeProducts.total}
                  from={homeProducts.from}
                  to={homeProducts.to}
                />
              </>
            )}
          </div>
        </section>

        {/* ================= Carrousel défilant : produits à la une ================= */}
        {featured.length > 0 && (
          <section className="py-14 sm:py-20 bg-background overflow-hidden">
            <motion.div {...reveal} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
              <p className="text-primary text-sm font-bold tracking-wider uppercase">À la une</p>
              <h2 className="text-2xl sm:text-4xl font-display font-extrabold tracking-tight mt-2">Les plus demandés</h2>
            </motion.div>
            <div className="pause-on-hover">
              <div className="flex w-max gap-4 sm:gap-6 animate-marquee-slow px-4">
                {[...featured.slice(0, 10), ...featured.slice(0, 10)].map((prod, i) => (
                  <div key={`${prod.id}-${i}`} aria-hidden={i >= Math.min(featured.length, 10)} inert={i >= Math.min(featured.length, 10)}>
                    <ProductCard prod={prod} compact />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ================= Témoignages ================= */}
        {testimonials.length > 0 && (
          <section className="py-14 sm:py-20 bg-card border-y border-border">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div {...reveal} className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
                <p className="text-primary text-sm font-bold tracking-wider uppercase">Témoignages</p>
                <h2 className="text-2xl sm:text-4xl font-display font-extrabold tracking-tight mt-2">Ce que disent nos clients</h2>
              </motion.div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-8">
                {testimonials.slice(0, 6).map((test, i) => (
                  <motion.figure
                    key={test.id}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    whileHover={{ y: -6 }}
                    className="bg-background border border-border p-6 rounded-3xl shadow-sm"
                  >
                    <div className="flex gap-1 mb-4" aria-label={`${test.rating} sur 5`}>
                      {Array.from({ length: Math.max(0, Math.min(5, test.rating || 0)) }).map((_, k) => (
                        <Star key={k} className="w-4 h-4 text-amber-400 fill-amber-400" aria-hidden="true" />
                      ))}
                    </div>
                    <blockquote className="text-muted text-sm italic leading-relaxed">« {test.comment} »</blockquote>
                    <figcaption className="mt-6 pt-4 border-t border-border font-bold text-sm text-foreground">
                      {test.client_name}
                    </figcaption>
                  </motion.figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ================= Venez nous voir ================= */}
        <section className="py-14 sm:py-20 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              {...reveal}
              className="relative overflow-hidden isolate text-white rounded-[2rem] p-6 sm:p-10 md:p-14 shadow-2xl"
            >
              <img
                src={hd("1491933382434-500287f9b54b")}
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute inset-0 -z-20 w-full h-full object-cover"
              />
              <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-br from-secondary via-secondary/90 to-primary/70" />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 items-center">
                <div className="space-y-6">
                  <h2 className="text-2xl sm:text-4xl font-display font-extrabold">Venez nous rendre visite</h2>
                  <p className="text-blue-100 text-sm md:text-base leading-relaxed">
                    Toute l&apos;équipe de {STORE.name} vous accueille au Marché Central de {STORE.city}. {STORE.tagline}
                  </p>
                  <ul className="space-y-4">
                    <li className="flex items-start gap-3.5">
                      <MapPin className="w-5 h-5 text-accent shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <h3 className="font-bold text-sm">Adresse</h3>
                        <p className="text-blue-100 text-sm mt-0.5">{site.address}</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3.5">
                      <Clock className="w-5 h-5 text-accent shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <h3 className="font-bold text-sm">Horaires</h3>
                        <p className="text-blue-100 text-sm mt-0.5">{site.hours}</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-3.5">
                      <Phone className="w-5 h-5 text-accent shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <h3 className="font-bold text-sm">Téléphone</h3>
                        <p className="text-sm mt-0.5 flex flex-col">
                          {[site.phone, site.phoneSecondary].filter(Boolean).map((p) => (
                            <a key={p} href={telHref(p)} className="text-blue-100 hover:text-white">{p}</a>
                          ))}
                        </p>
                      </div>
                    </li>
                  </ul>
                </div>

                <div className="space-y-5">
                <StoreMap className="h-64 sm:h-80" />
                <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-3xl p-6 text-center space-y-4">
                  <h3 className="text-lg font-bold">Une question sur un produit ?</h3>
                  <p className="text-blue-100 text-sm">Écrivez-nous sur WhatsApp, sur Telegram ou via le formulaire de contact.</p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                    <a
                      href={whatsappHref(site.whatsapp, `Bonjour ${STORE.name}, j'ai une question.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-white px-6 py-3 rounded-2xl text-sm font-bold"
                    >
                      <WhatsAppIcon className="w-4 h-4" /> WhatsApp
                    </a>
                    <a
                      href={telegramHref(site.telegram)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 bg-[#229ED9] hover:bg-[#1c8cc2] text-white px-6 py-3 rounded-2xl text-sm font-bold"
                    >
                      <TelegramIcon className="w-4 h-4" /> Telegram
                    </a>
                    <Link
                      href="/contact"
                      className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-2xl text-sm font-bold"
                    >
                      Formulaire de contact
                    </Link>
                  </div>
                </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
      <WhatsAppButton />
    </>
  );
}
