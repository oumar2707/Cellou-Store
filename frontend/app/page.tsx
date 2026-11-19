"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Smartphone,
  Laptop,
  Wifi,
  Wrench,
  ChevronRight,
  ShieldCheck,
  Zap,
  Clock,
  ArrowRight,
  MessageCircle,
  FileText,
  Star,
  CheckCircle,
} from "lucide-react";

import Header from "../components/Header";
import Footer from "../components/Footer";
import WhatsAppButton from "../components/WhatsAppButton";
import { getProducts, getServices, getTestimonials } from "../utils/api";

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [prodData, servData, testData] = await Promise.all([
          getProducts({ featured: true }),
          getServices({ featured: true }),
          getTestimonials(),
        ]);
        setProducts(prodData);
        setServices(servData);
        setTestimonials(testData);
      } catch (err) {
        console.error("Error loading home page data", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const categories = [
    {
      name: "Smartphones",
      icon: <Smartphone className="w-8 h-8 text-primary" />,
      desc: "iPhone, Samsung, Xiaomi et accessoires mobiles de protection.",
      link: "/boutique?category=smartphones",
      color: "from-blue-500/20 to-indigo-500/20",
    },
    {
      name: "Ordinateurs & Tech",
      icon: <Laptop className="w-8 h-8 text-indigo-500" />,
      desc: "MacBook, laptops Windows, ordinateurs de bureau et composants.",
      link: "/boutique?category=ordinateurs",
      color: "from-purple-500/20 to-pink-500/20",
    },
    {
      name: "Routeurs & Réseaux",
      icon: <Wifi className="w-8 h-8 text-emerald-500" />,
      desc: "Modems 4G/5G, routeurs Wi-Fi 6 et solutions Internet performantes.",
      link: "/boutique?category=reseaux",
      color: "from-emerald-500/20 to-teal-500/20",
    },
    {
      name: "Services & Support",
      icon: <Wrench className="w-8 h-8 text-amber-500" />,
      desc: "Installation OS, configuration réseau et dépannage à domicile.",
      link: "/services",
      color: "from-amber-500/20 to-orange-500/20",
    },
  ];

  return (
    <>
      <Header />
      
      {/* Local SEO JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            "name": "AOD Mobile Connect & Tech",
            "image": "https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=800&auto=format&fit=crop&q=80",
            "telephone": "+224629195203",
            "email": "contact@aodmobileconnect.com",
            "address": {
              "@type": "PostalAddress",
              "streetAddress": "Kaloum",
              "addressLocality": "Conakry",
              "addressCountry": "GN"
            },
            "openingHoursSpecification": {
              "@type": "OpeningHoursSpecification",
              "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
              "opens": "08:30",
              "closes": "19:00"
            },
            "priceRange": "$$"
          })
        }}
      />

      <main className="flex-grow pt-20">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden py-24 md:py-32 bg-gradient-to-br from-secondary via-secondary to-blue-950 text-white">
          {/* Tech background images grid */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1920&auto=format&fit=crop&q=80')` }}></div>
            <div className="absolute inset-0 bg-gradient-to-br from-secondary/90 via-secondary/80 to-blue-950/90"></div>
          </div>
          {/* Decorative blur circles */}
          <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-primary/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/10 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl"></div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="space-y-6 text-center lg:text-left"
              >
                <span className="inline-flex items-center space-x-2 bg-primary/20 text-primary border border-primary/30 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase">
                  <Zap className="w-3.5 h-3.5 mr-1" /> Nouvel arrivage Wi-Fi 6 disponible
                </span>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold tracking-tight leading-tight">
                  Le Carrefour du <br />
                  <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-400">
                    Mobile & de la Tech
                  </span> <br />
                  à Conakry
                </h1>
                <p className="text-gray-300 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed">
                  AOD Mobile Connect & Tech vous propose le meilleur des smartphones neufs, ordinateurs professionnels et routeurs internet, ainsi que des prestations de maintenance informatique de premier ordre.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                  <Link
                    href="/boutique"
                    className="w-full sm:w-auto text-center bg-primary text-white hover:bg-primary-hover px-8 py-4 rounded-xl font-bold shadow-lg shadow-primary/25 hover:shadow-xl transition-all transform hover:-translate-y-0.5"
                  >
                    Découvrir la Boutique
                  </Link>
                  <Link
                    href="/services"
                    className="w-full sm:w-auto text-center bg-white/10 hover:bg-white/15 text-white border border-white/20 px-8 py-4 rounded-xl font-bold transition-all"
                  >
                    Nos Services
                  </Link>
                </div>

                {/* Micro metrics */}
                <div className="grid grid-cols-3 gap-6 pt-8 border-t border-white/10 max-w-md mx-auto lg:mx-0">
                  <div>
                    <h3 className="text-2xl font-bold font-display text-white">100%</h3>
                    <p className="text-gray-400 text-xs mt-1">Produits Originaux</p>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold font-display text-white">24h</h3>
                    <p className="text-gray-400 text-xs mt-1">Devis Rapide</p>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold font-display text-white">4.8★</h3>
                    <p className="text-gray-400 text-xs mt-1">Note Clients</p>
                  </div>
                </div>
              </motion.div>

              {/* Graphic Mockup / Image Showcase */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="hidden lg:block relative"
              >
                <div className="relative mx-auto max-w-md aspect-square rounded-2xl bg-gradient-to-tr from-primary/10 to-indigo-500/10 border border-white/10 overflow-hidden shadow-2xl flex items-center justify-center">
                  <div className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-overlay" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=800&auto=format&fit=crop&q=80')` }}></div>
                  <div className="relative space-y-4 p-8 text-center bg-secondary/80 backdrop-blur-md rounded-2xl border border-white/10 max-w-sm mx-auto shadow-xl">
                    <Smartphone className="w-12 h-12 text-primary mx-auto animate-bounce" />
                    <h3 className="text-xl font-bold">AOD Mobile & Tech</h3>
                    <p className="text-gray-400 text-xs">
                      Matériel garanti, configuration sur site incluse à Conakry.
                    </p>
                    <div className="flex justify-center space-x-1.5">
                      <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                      <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                      <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                      <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                      <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* TRUST FLAGS */}
        <section className="bg-white dark:bg-slate-900 py-8 border-y border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
              <div className="flex flex-col md:flex-row items-center md:items-start space-y-3 md:space-y-0 md:space-x-4 p-4">
                <div className="p-3 rounded-xl bg-primary/10 text-primary">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-base">Qualité & Garantie</h4>
                  <p className="text-muted text-sm mt-0.5">Tous nos produits sont authentiques avec garantie de 6 à 12 mois.</p>
                </div>
              </div>
              <div className="flex flex-col md:flex-row items-center md:items-start space-y-3 md:space-y-0 md:space-x-4 p-4">
                <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-base">Conseil WhatsApp Continu</h4>
                  <p className="text-muted text-sm mt-0.5">Nos experts vous guident directement par messagerie instantanée.</p>
                </div>
              </div>
              <div className="flex flex-col md:flex-row items-center md:items-start space-y-3 md:space-y-0 md:space-x-4 p-4">
                <div className="p-3 rounded-xl bg-amber-500/10 text-amber-500">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-base">Devis Gratuit sous 24h</h4>
                  <p className="text-muted text-sm mt-0.5">Recevez une proposition budgétaire claire pour vos besoins de flotte.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CATEGORY GRID */}
        <section className="py-20 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl font-display font-extrabold tracking-tight">
                Que recherchez-vous aujourd'hui ?
              </h2>
              <p className="text-muted mt-3 text-base">
                Parcourez nos rayons matériels ou explorez nos solutions informatiques.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {categories.map((cat, i) => (
                <Link
                  key={cat.name}
                  href={cat.link}
                  className="group relative overflow-hidden bg-card border border-border p-6 rounded-2xl shadow-sm hover:shadow-xl hover:border-primary/20 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className={`p-4 rounded-xl bg-gradient-to-br ${cat.color} w-fit`}>
                      {cat.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">
                        {cat.name}
                      </h3>
                      <p className="text-muted text-sm mt-2 leading-relaxed">
                        {cat.desc}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center text-primary text-xs font-bold mt-6 group-hover:translate-x-1 transition-transform">
                    <span>Voir le rayon</span>
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURED SERVICES */}
        <section className="py-20 bg-background dark:bg-slate-900/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-end justify-between mb-12">
              <div>
                <span className="text-primary text-sm font-bold tracking-wider uppercase">Expertise & Service</span>
                <h2 className="text-3xl font-display font-extrabold tracking-tight mt-2">
                  Nos Services Informatiques
                </h2>
              </div>
              <Link href="/services" className="flex items-center text-primary text-sm font-bold mt-4 md:mt-0 hover:underline">
                <span>Tous nos services</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {loading ? (
                Array(3).fill(0).map((_, idx) => (
                  <div key={idx} className="h-64 rounded-2xl bg-card border border-border animate-pulse"></div>
                ))
              ) : services.slice(0, 3).map((serv) => (
                <div
                  key={serv.id}
                  className="bg-card border border-border rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full">
                      Service Pro
                    </span>
                    <h3 className="font-bold text-xl mt-4 text-foreground">{serv.name}</h3>
                    <p className="text-muted text-sm mt-3 leading-relaxed line-clamp-3">
                      {serv.description}
                    </p>
                  </div>
                  <div className="mt-8 pt-6 border-t border-border flex items-center justify-between">
                    <div>
                      <span className="text-xs text-muted block">À partir de</span>
                      <span className="text-lg font-extrabold text-foreground">
                        {((serv.price_from ?? serv.base_price ?? 0)).toLocaleString()} {serv.currency ?? 'GNF'}
                      </span>
                    </div>
                    <Link
                      href={`/services/${serv.slug}`}
                      className="bg-primary/5 hover:bg-primary text-primary hover:text-white p-2.5 rounded-xl transition-all"
                      aria-label="En savoir plus"
                    >
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURED PRODUCTS */}
        <section className="py-20 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-end justify-between mb-12">
              <div>
                <span className="text-primary text-sm font-bold tracking-wider uppercase">Arrivages & Populaire</span>
                <h2 className="text-3xl font-display font-extrabold tracking-tight mt-2">
                  Matériels à la Une
                </h2>
              </div>
              <Link href="/boutique" className="flex items-center text-primary text-sm font-bold mt-4 md:mt-0 hover:underline">
                <span>Voir toute la boutique</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {loading ? (
                Array(4).fill(0).map((_, idx) => (
                  <div key={idx} className="h-80 rounded-2xl bg-card border border-border animate-pulse"></div>
                ))
              ) : products.slice(0, 4).map((prod) => {
                const imageUrl = prod.images?.[0]?.url || prod.images?.[0]?.image_url || prod.image_url || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80";

                
                // Formulate WhatsApp order link
                const waMessage = `Bonjour AOD Mobile, je suis intéressé par le produit "${prod.name}" (Prix: ${prod.price.toLocaleString()} GNF) vu sur votre site.`;
                const waUrl = `https://wa.me/224629195203?text=${encodeURIComponent(waMessage)}`;

                return (
                  <div
                    key={prod.id}
                    className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all group flex flex-col"
                  >
                    {/* Image frame */}
                    <div className="relative overflow-hidden aspect-square bg-background dark:bg-slate-800">
                      <img
                        src={imageUrl}
                        alt={prod.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {prod.category && (
                        <span className="absolute top-3 left-3 bg-secondary/80 text-white text-xs font-semibold px-2.5 py-1 rounded-lg backdrop-blur-sm">
                          {prod.category.name}
                        </span>
                      )}
                    </div>

                    {/* Meta info */}
                    <div className="p-5 flex-grow flex flex-col justify-between">
                      <div>
                        <span className="text-xs text-muted block">{prod.brand}</span>
                        <h3 className="font-bold text-base text-foreground mt-1 line-clamp-2 hover:text-primary transition-colors">
                          <Link href={`/boutique/${prod.slug}`}>{prod.name}</Link>
                        </h3>
                        <span className="text-xl font-extrabold text-foreground mt-3 block">
                          {prod.price.toLocaleString()} {prod.currency}
                        </span>
                      </div>

                      {/* Dual CTA buttons */}
                      <div className="grid grid-cols-2 gap-2 mt-6">
                        <Link
                          href={`/contact?type=devis&product=${prod.id}`}
                          className="flex items-center justify-center space-x-1.5 border border-border hover:border-primary hover:bg-primary/5 text-foreground hover:text-primary py-2.5 rounded-xl text-xs font-semibold transition-all"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Devis</span>
                        </Link>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center space-x-1.5 bg-[#25D366] hover:bg-[#20ba5a] text-white py-2.5 rounded-xl text-xs font-bold shadow-md shadow-green-500/10 hover:shadow-green-500/20 transition-all"
                        >
                          <MessageCircle className="w-3.5 h-3.5 fill-white" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section className="py-20 bg-background dark:bg-slate-900/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-primary text-sm font-bold tracking-wider uppercase">Témoignages</span>
              <h2 className="text-3xl font-display font-extrabold tracking-tight mt-2">
                Ce que disent nos clients
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {testimonials.map((test) => (
                <div
                  key={test.id}
                  className="bg-card border border-border p-6 rounded-2xl shadow-sm relative"
                >
                  <div className="flex space-x-1 text-amber-400 mb-4">
                    {Array(test.rating).fill(0).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-muted text-sm italic leading-relaxed">
                    "{test.content}"
                  </p>
                  <div className="mt-6 pt-4 border-t border-border flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-foreground">{test.client_name}</h4>
                      <p className="text-xs text-muted mt-0.5">
                        {test.role}, {test.company}
                      </p>
                    </div>
                    <CheckCircle className="w-5 h-5 text-primary" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* HORAIRES & ADRESSE PANEL */}
        <section className="py-20 bg-background border-t border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-gradient-to-br from-secondary to-blue-950 text-white rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-cover bg-center opacity-10 mix-blend-overlay" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1000&auto=format&fit=crop&q=80')` }}></div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 relative z-10 items-center">
                <div className="space-y-6">
                  <h3 className="text-3xl font-display font-extrabold">Venez nous rendre visite</h3>
                  <p className="text-gray-300 text-sm md:text-base leading-relaxed">
                    Notre boutique et notre atelier de maintenance technique vous accueillent à Kaloum. Passez acheter votre matériel ou faire diagnostiquer vos ordinateurs et réseaux.
                  </p>
                  <div className="space-y-4">
                    <div className="flex items-start space-x-3.5">
                      <MapPinIcon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-sm">Adresse</h4>
                        <p className="text-gray-400 text-xs mt-0.5">Kaloum, Conakry, République de Guinée</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3.5">
                      <Clock className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-sm">Horaires d'Ouverture</h4>
                        <p className="text-gray-400 text-xs mt-0.5">Lundi - Samedi : 08h30 - 19h00 (Dimanche fermé)</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Map Mock / Action frame */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center space-y-4">
                  <h4 className="text-lg font-bold">Des questions ou un projet de réseau ?</h4>
                  <p className="text-gray-400 text-xs">
                    Contactez-nous directement en ligne. Nos devis sont gratuits et rapides.
                  </p>
                  <div className="pt-2">
                    <Link
                      href="/contact"
                      className="inline-flex items-center space-x-2 bg-primary text-white hover:bg-primary-hover px-6 py-3 rounded-xl text-sm font-semibold transition-all shadow-md shadow-primary/20"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Formulaire de Contact</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <WhatsAppButton />
    </>
  );
}

// Quick custom MapPin helper
function MapPinIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}
