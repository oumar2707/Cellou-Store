"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Clock, HelpCircle, FileText } from "lucide-react";

import Header from "../../components/Header";
import Footer from "../../components/Footer";
import WhatsAppButton from "../../components/WhatsAppButton";
import { getServices } from "../../utils/api";
import { useI18n, fmt } from "../../components/LanguageContext";

export default function ServicesPage() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useI18n();

  useEffect(() => {
    async function loadServices() {
      try {
        const data = await getServices();
        setServices(data);
      } catch (err) {
        console.error("Error loading services", err);
      } finally {
        setLoading(false);
      }
    }
    loadServices();
  }, []);

  const steps = t.services.steps.map((s, i) => ({ num: `0${i + 1}`, ...s }));

  return (
    <>
      <Header />
      <main className="flex-grow pt-24 pb-20 bg-background text-foreground">
        {/* Banner */}
        <section className="bg-background dark:bg-card/50 py-16 border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
            <span className="text-primary text-sm font-bold tracking-wider uppercase">{t.services.kicker}</span>
            <h1 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight mt-2">
              {t.services.title}
            </h1>
            <p className="text-muted mt-4 text-sm md:text-base leading-relaxed">
              {t.services.intro}
            </p>
          </div>
        </section>

        {/* Liste des services */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {Array(3).fill(0).map((_, i) => (
                  <div key={i} className="h-72 bg-card border border-border rounded-2xl animate-pulse"></div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {services.map((serv) => (
                  <div
                    key={serv.id}
                    className="bg-card border border-border rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full">
                          {t.services.badge}
                        </span>
                        <span className="text-xs text-muted flex items-center">
                          <Clock className="w-3.5 h-3.5 me-1" />
                          {serv.duration_estimate || serv.duration || t.services.fast}
                        </span>
                      </div>
                      
                      <h3 className="font-bold text-xl text-foreground mt-2">{serv.name}</h3>
                      <p className="text-muted text-sm leading-relaxed line-clamp-4">
                        {serv.description}
                      </p>
                    </div>

                    <div className="mt-8 pt-6 border-t border-border flex items-center justify-between">
                      <div>
                        <span className="text-xs text-muted block">{t.services.estimatedPrice}</span>
                        <span className="text-lg font-extrabold text-foreground">
                          {fmt(t.services.fromPrice, { price: (serv.price_from ?? serv.base_price ?? 0).toLocaleString(), currency: serv.currency ?? "GNF" })}
                        </span>
                      </div>
                      <Link
                        href={`/services/${serv.slug}`}
                        className="flex items-center space-x-1.5 bg-primary text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-md hover:bg-primary-hover transition-colors"
                      >
                        <span>{t.services.details}</span>
                        <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* METHODOLOGY SECTION */}
        <section className="py-20 bg-background dark:bg-card/50 border-y border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-primary text-sm font-bold tracking-wider uppercase">{t.services.processKicker}</span>
              <h2 className="text-3xl font-display font-extrabold tracking-tight mt-2">
                {t.services.processTitle}
              </h2>
              <p className="text-muted mt-3 text-sm">
                {t.services.processText}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {steps.map((st) => (
                <div key={st.num} className="bg-card border border-border p-6 rounded-2xl relative shadow-sm">
                  <span className="text-4xl font-extrabold text-primary/10 absolute top-4 end-4 font-display">
                    {st.num}
                  </span>
                  <h3 className="font-bold text-base text-foreground mt-4">{st.name}</h3>
                  <p className="text-muted text-xs mt-3 leading-relaxed">
                    {st.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Appel à l'action */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 text-center space-y-6">
            <h2 className="text-3xl font-display font-extrabold">{t.services.ctaTitle}</h2>
            <p className="text-muted text-sm leading-relaxed max-w-xl mx-auto">
              {t.services.ctaText}
            </p>
            <div className="pt-4 flex flex-col sm:flex-row justify-center items-center gap-4">
              <Link
                href="/contact?type=devis"
                className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-primary text-white hover:bg-primary-hover px-8 py-4 rounded-xl font-bold shadow-lg transition-all"
              >
                <FileText className="w-5 h-5" />
                <span>{t.services.requestQuoteOnline}</span>
              </Link>
              <a
                href="https://wa.me/224629195203"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto flex items-center justify-center space-x-2 border border-border bg-card text-foreground hover:bg-foreground/5 px-8 py-4 rounded-xl font-bold transition-all"
              >
                <HelpCircle className="w-5 h-5" />
                <span>{t.services.talkToExpert}</span>
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
