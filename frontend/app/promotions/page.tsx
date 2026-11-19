"use client";

import { API_BASE_URL } from "../../utils/config";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Tag, Calendar, ArrowRight, MessageCircle, FileText, Sparkles, Copy, Check, Clock, ShieldCheck, Flame } from "lucide-react";

import Header from "../../components/Header";
import Footer from "../../components/Footer";
import WhatsAppButton from "../../components/WhatsAppButton";
import { useCart } from "../../components/CartContext";

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState<any[]>([]);
  const [discountedProducts, setDiscountedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const { addToCart } = useCart();

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const API_BASE = API_BASE_URL;
        
        // Load Promos
        const resPromo = await fetch(`${API_BASE}/promotions/`);
        if (resPromo.ok) {
          setPromotions(await resPromo.json());
        }

        // Load Products to filter discounted ones (compare_at_price > price)
        const resProd = await fetch(`${API_BASE}/products/`);
        if (resProd.ok) {
          const prods = await resProd.json();
          const itemsWithDiscount = prods.filter((p: any) => p.compare_at_price && p.compare_at_price > p.price);
          setDiscountedProducts(itemsWithDiscount);
        }
      } catch (e) {
        console.warn("API Promotions offline, using fallback");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 3000);
  };

  const defaultPromos = [
    {
      id: 1,
      name: "🔥 Offre Spéciale Équipement Pro & Bureautique",
      description: "Bénéficiez de 10% de réduction immédiate sur tous les MacBook Pro, Dell XPS et Lenovo ThinkPad avec réinstallation Windows/macOS offerte.",
      discount_percent: 10,
      code: "AOD10",
      end_date: "2026-08-31"
    },
    {
      id: 2,
      name: "⚡ Pack Réseau Wi-Fi 6 & 5G Entreprise",
      description: "Pour tout achat d'un routeur 5G Huawei ou TP-Link Mesh, la configuration logicielle et l'optimisation de la bande passante sont 100% gratuites à Conakry.",
      discount_percent: 15,
      code: "WELCOME50",
      end_date: "2026-08-15"
    }
  ];

  const activePromos = promotions.length > 0 ? promotions : defaultPromos;

  return (
    <>
      <Header />
      <main className="flex-grow pt-24 pb-20 bg-background text-foreground">
        
        {/* HERO PROMO BANNER */}
        <section className="relative overflow-hidden bg-gradient-to-br from-secondary via-slate-900 to-blue-950 text-white py-16 border-b border-border">
          <div className="absolute inset-0 bg-cover bg-center opacity-10 mix-blend-overlay" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200&auto=format&fit=crop&q=80')` }}></div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 max-w-3xl">
            <span className="inline-flex items-center space-x-2 bg-primary/20 border border-primary/40 text-primary-light text-xs font-bold px-3.5 py-1.5 rounded-full uppercase tracking-wider mb-4 backdrop-blur-md">
              <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
              <span>Bonnes Affaires & Réductions Exclusives</span>
            </span>

            <h1 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight mt-2 flex items-center justify-center">
              <Flame className="w-9 h-9 mr-3 text-red-500 animate-bounce" />
              Promotions & Ventes Flash
            </h1>
            
            <p className="text-gray-300 mt-4 text-sm md:text-base leading-relaxed">
              Profitez des meilleurs prix sur nos smartphones, ordinateurs portables et matériels réseaux à Conakry. Utilisez nos coupons promo ou commandez directement sur WhatsApp !
            </p>
          </div>
        </section>

        {/* SECTION 1: CLAIMABLE COUPONS */}
        <section className="py-12 bg-background dark:bg-slate-900/40 border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-xl mx-auto mb-8">
              <h2 className="text-xl md:text-2xl font-display font-extrabold flex items-center justify-center">
                <Tag className="w-6 h-6 mr-2 text-primary" />
                Vos Codes Promo à Appliquer au Panier
              </h2>
              <p className="text-xs text-muted mt-1">Copiez le code et insérez-le lors de votre commande pour appliquer la remise immédiatement.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              
              {/* Coupon 1 */}
              <div className="bg-card border-2 border-dashed border-primary/40 hover:border-primary rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 transition-all">
                <div className="space-y-1 text-center sm:text-left">
                  <div className="flex items-center space-x-2 justify-center sm:justify-start">
                    <span className="bg-red-500 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-md">-10% SUR TOUT</span>
                    <span className="text-xs font-bold text-foreground">Remise Globale</span>
                  </div>
                  <h3 className="font-extrabold text-base text-foreground">Coupon AOD10</h3>
                  <p className="text-xs text-muted">10% de réduction sur l'ensemble de votre panier d'achat matériel.</p>
                </div>

                <button
                  onClick={() => copyToClipboard("AOD10")}
                  className={`w-full sm:w-auto px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center justify-center space-x-2 shrink-0 ${
                    copiedCode === "AOD10"
                      ? "bg-emerald-600 text-white"
                      : "bg-primary hover:bg-primary-hover text-white shadow-md shadow-primary/20"
                  }`}
                >
                  {copiedCode === "AOD10" ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copié !</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copier AOD10</span>
                    </>
                  )}
                </button>
              </div>

              {/* Coupon 2 */}
              <div className="bg-card border-2 border-dashed border-amber-500/40 hover:border-amber-500 rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 transition-all">
                <div className="space-y-1 text-center sm:text-left">
                  <div className="flex items-center space-x-2 justify-center sm:justify-start">
                    <span className="bg-amber-500 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-md">-50 000 GNF</span>
                    <span className="text-xs font-bold text-foreground">Première Commande</span>
                  </div>
                  <h3 className="font-extrabold text-base text-foreground">Coupon WELCOME50</h3>
                  <p className="text-xs text-muted">Dès 500 000 GNF d'achat pour vos premiers équipements.</p>
                </div>

                <button
                  onClick={() => copyToClipboard("WELCOME50")}
                  className={`w-full sm:w-auto px-5 py-3 rounded-2xl text-xs font-bold transition-all flex items-center justify-center space-x-2 shrink-0 ${
                    copiedCode === "WELCOME50"
                      ? "bg-emerald-600 text-white"
                      : "bg-amber-500 hover:bg-amber-600 text-white shadow-md shadow-amber-500/20"
                  }`}
                >
                  {copiedCode === "WELCOME50" ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copié !</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copier WELCOME50</span>
                    </>
                  )}
                </button>
              </div>

            </div>
          </div>
        </section>

        {/* SECTION 2: SPECIAL OFFER CARDS */}
        <section className="py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-display font-extrabold text-foreground">
                Offres du Moment & Offres Spéciales
              </h2>
              <span className="text-xs text-muted flex items-center space-x-1">
                <Clock className="w-4 h-4 text-primary" />
                <span>Offres renouvelées chaque semaine</span>
              </span>
            </div>

            {loading ? (
              Array(2).fill(0).map((_, i) => (
                <div key={i} className="h-48 bg-card border border-border rounded-3xl animate-pulse"></div>
              ))
            ) : (
              activePromos.map((promo) => {
                const waMessage = `Bonjour AOD Mobile, je vous contacte au sujet de l'offre spéciale "${promo.name}" vue sur le site.`;
                const waUrl = `https://wa.me/224629195203?text=${encodeURIComponent(waMessage)}`;

                return (
                  <div
                    key={promo.id}
                    className="bg-card border-2 border-primary/20 hover:border-primary rounded-3xl p-6 md:p-8 shadow-sm hover:shadow-xl transition-all relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
                  >
                    {/* Discount badge */}
                    {promo.discount_percent && (
                      <div className="absolute top-0 right-0 bg-primary text-white text-xs font-black px-4 py-1.5 rounded-bl-2xl shadow-md">
                        -{promo.discount_percent}% de remise
                      </div>
                    )}

                    <div className="space-y-4 max-w-xl">
                      <h3 className="font-display font-extrabold text-xl md:text-2xl text-foreground">
                        {promo.name}
                      </h3>
                      <p className="text-muted text-sm leading-relaxed">
                        {promo.description}
                      </p>
                      
                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
                        <div className="flex items-center space-x-1.5 font-bold text-emerald-500">
                          <ShieldCheck className="w-4 h-4" />
                          <span>Garantie Authenticité AOD</span>
                        </div>
                        {promo.end_date && (
                          <div className="flex items-center space-x-1 text-muted">
                            <Calendar className="w-4 h-4 text-primary" />
                            <span>Valable jusqu'au {new Date(promo.end_date).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-col gap-3 w-full md:w-auto shrink-0">
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full md:w-auto text-center flex items-center justify-center space-x-2 bg-[#25D366] hover:bg-[#20ba5a] text-white px-6 py-3.5 rounded-2xl text-xs font-extrabold shadow-lg shadow-green-500/20 transition-all transform active:scale-95"
                      >
                        <MessageCircle className="w-4 h-4 fill-white" />
                        <span>Profiter sur WhatsApp</span>
                      </a>
                      
                      <Link
                        href="/boutique"
                        className="w-full md:w-auto text-center flex items-center justify-center space-x-2 border border-border hover:border-primary text-foreground hover:text-primary px-6 py-3.5 rounded-2xl text-xs font-extrabold transition-all"
                      >
                        <span>Parcourir le catalogue</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* SECTION 3: DISCOUNTED PRODUCTS GRID */}
        {discountedProducts.length > 0 && (
          <section className="py-16 bg-background dark:bg-slate-900/40 border-t border-border">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-xl mx-auto mb-12">
                <span className="text-primary text-xs font-bold tracking-wider uppercase">En Promo Directe</span>
                <h2 className="text-2xl font-display font-extrabold mt-1">
                  Articles avec Baisse de Prix
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {discountedProducts.map((prod) => {
                  const imageUrl = prod.images?.[0]?.url || prod.images?.[0]?.image_url || prod.image_url || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80";
                  const savings = prod.compare_at_price - prod.price;

                  return (
                    <div
                      key={prod.id}
                      className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group"
                    >
                      <div className="relative overflow-hidden aspect-square bg-background dark:bg-slate-800">
                        <img src={imageUrl} alt={prod.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <span className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-black px-2.5 py-1 rounded-lg shadow-md">
                          Économisez {savings.toLocaleString()} GNF
                        </span>
                      </div>

                      <div className="p-5 flex-grow flex flex-col justify-between">
                        <div>
                          <span className="text-xs text-muted block">{prod.brand}</span>
                          <h3 className="font-bold text-sm text-foreground mt-1 line-clamp-2">
                            <Link href={`/boutique/${prod.slug}`}>{prod.name}</Link>
                          </h3>

                          <div className="mt-3 flex items-baseline space-x-2">
                            <span className="text-lg font-black text-primary">
                              {prod.price.toLocaleString()} GNF
                            </span>
                            <span className="text-xs text-muted line-through">
                              {prod.compare_at_price.toLocaleString()} GNF
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => addToCart(prod)}
                          className="mt-4 w-full bg-primary hover:bg-primary-hover text-white py-2.5 rounded-xl text-xs font-extrabold shadow-md shadow-primary/20 transition-all"
                        >
                          Ajouter au panier
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
