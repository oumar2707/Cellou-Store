"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Tag, Calendar, ArrowRight, MessageCircle, FileText } from "lucide-react";

import Header from "../../components/Header";
import Footer from "../../components/Footer";
import WhatsAppButton from "../../components/WhatsAppButton";

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPromos() {
      setLoading(true);
      try {
        const res = await fetch("http://localhost:8000/api/v1/promotions/");
        if (res.ok) {
          setPromotions(await res.json());
        } else {
          // Set some fallback promotions if empty/down
          setPromotions([
            {
              id: 1,
              name: "Promo Spéciale Rentrée Scolaire & Pro",
              description: "Bénéficiez de 10% de réduction immédiate sur tous nos ordinateurs MacBook et ordinateurs portables de bureau, avec réinstallation système offerte.",
              discount_percent: 10,
              start_date: "2026-07-01",
              end_date: "2026-07-31",
              is_active: true
            },
            {
              id: 2,
              name: "Installation Réseau Entreprise Offerte",
              description: "Pour tout achat d'un pack de 2 routeurs Wi-Fi 6 professionnels, la configuration logicielle et l'optimisation de la bande passante sont gratuites.",
              discount_percent: 15,
              start_date: "2026-07-05",
              end_date: "2026-07-20",
              is_active: true
            }
          ]);
        }
      } catch {
        setPromotions([
          {
            id: 1,
            name: "Promo Spéciale Rentrée Scolaire & Pro",
            description: "Bénéficiez de 10% de réduction immédiate sur tous nos ordinateurs MacBook et ordinateurs portables de bureau, avec réinstallation système offerte.",
            discount_percent: 10,
            start_date: "2026-07-01",
            end_date: "2026-07-31",
            is_active: true
          },
          {
            id: 2,
            name: "Installation Réseau Entreprise Offerte",
            description: "Pour tout achat d'un pack de 2 routeurs Wi-Fi 6 professionnels, la configuration logicielle et l'optimisation de la bande passante sont gratuites.",
            discount_percent: 15,
            start_date: "2026-07-05",
            end_date: "2026-07-20",
            is_active: true
          }
        ]);
      } finally {
        setLoading(false);
      }
    }
    loadPromos();
  }, []);

  return (
    <>
      <Header />
      <main className="flex-grow pt-24 pb-20 bg-background text-foreground">
        {/* Banner */}
        <section className="bg-slate-50 dark:bg-slate-900/50 py-16 border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
            <span className="text-primary text-sm font-bold tracking-wider uppercase">Bonnes Affaires</span>
            <h1 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight mt-2 flex items-center justify-center">
              <Tag className="w-8 h-8 mr-3 text-primary animate-pulse" />
              Promotions du Moment
            </h1>
            <p className="text-muted mt-4 text-sm md:text-base leading-relaxed">
              Ne manquez pas nos offres exclusives sur le matériel réseau, les smartphones et les services de configuration informatique. Propositions limitées dans le temps.
            </p>
          </div>
        </section>

        {/* Promos grid */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            {loading ? (
              Array(2).fill(0).map((_, i) => (
                <div key={i} className="h-48 bg-card border border-border rounded-2xl animate-pulse"></div>
              ))
            ) : promotions.length === 0 ? (
              <div className="text-center py-16 bg-card border border-border rounded-2xl p-8">
                <Tag className="w-12 h-12 text-muted mx-auto mb-4" />
                <h3 className="font-bold text-lg">Aucune promotion active actuellement</h3>
                <p className="text-muted text-sm max-w-md mx-auto mt-2">
                  Revenez régulièrement pour découvrir nos remises sur le matériel et les services. En attendant, n'hésitez pas à parcourir notre boutique.
                </p>
                <Link
                  href="/boutique"
                  className="inline-block bg-primary text-white px-6 py-3 rounded-xl font-bold mt-6 hover:bg-primary-hover transition-colors"
                >
                  Visiter la boutique
                </Link>
              </div>
            ) : (
              promotions.map((promo) => {
                const waMessage = `Bonjour AOD Mobile, je vous contacte au sujet de la promotion "${promo.name}" vue sur le site.`;
                const waUrl = `https://wa.me/224629195203?text=${encodeURIComponent(waMessage)}`;

                return (
                  <div
                    key={promo.id}
                    className="bg-card border-2 border-primary/20 hover:border-primary rounded-2xl p-6 md:p-8 shadow-sm hover:shadow-lg transition-all relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
                  >
                    {/* Discount badge */}
                    <div className="absolute top-0 right-0 bg-primary text-white text-xs font-bold px-3 py-1 rounded-bl-xl">
                      -{promo.discount_percent}%
                    </div>

                    <div className="space-y-4 max-w-xl">
                      <h3 className="font-display font-bold text-xl md:text-2xl text-foreground">
                        {promo.name}
                      </h3>
                      <p className="text-muted text-sm leading-relaxed">
                        {promo.description}
                      </p>
                      
                      {/* Dates */}
                      {(promo.start_date || promo.end_date) && (
                        <div className="flex items-center text-xs text-muted space-x-2">
                          <Calendar className="w-4 h-4 text-primary" />
                          <span>
                            {promo.start_date && `Du ${new Date(promo.start_date).toLocaleDateString()}`}
                            {promo.end_date && ` au ${new Date(promo.end_date).toLocaleDateString()}`}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-col gap-3 w-full md:w-auto shrink-0">
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full md:w-auto text-center flex items-center justify-center space-x-1.5 bg-[#25D366] hover:bg-[#20ba5a] text-white px-5 py-3 rounded-xl text-sm font-bold shadow-md transition-all"
                      >
                        <MessageCircle className="w-4 h-4 fill-white" />
                        <span>Profiter sur WhatsApp</span>
                      </a>
                      <Link
                        href="/contact?type=devis"
                        className="w-full md:w-auto text-center flex items-center justify-center space-x-1.5 border border-border hover:border-primary text-foreground hover:text-primary px-5 py-3 rounded-xl text-sm font-semibold transition-all"
                      >
                        <FileText className="w-4 h-4" />
                        <span>Demander un Devis</span>
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
