"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight, Shield, Clock, HelpCircle, FileText } from "lucide-react";

import Header from "../../components/Header";
import Footer from "../../components/Footer";
import WhatsAppButton from "../../components/WhatsAppButton";
import { getServices } from "../../utils/api";

export default function ServicesPage() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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

  const steps = [
    { num: "01", name: "Audit & Étude", desc: "Nous analysons vos besoins réels, vos locaux ou vos ordinateurs sur site." },
    { num: "02", name: "Proposition & Devis", desc: "Nous vous envoyons une offre budgétaire détaillée sous 24h ouvrées." },
    { num: "03", name: "Exécution & Configuration", desc: "Nos ingénieurs déploient le matériel ou optimisent vos logiciels." },
    { num: "04", name: "Recette & Formation", desc: "Nous validons le bon fonctionnement et formons vos équipes à l'utilisation." },
  ];

  return (
    <>
      <Header />
      <main className="flex-grow pt-24 pb-20 bg-background text-foreground">
        {/* Banner */}
        <section className="bg-background dark:bg-slate-900/50 py-16 border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
            <span className="text-primary text-sm font-bold tracking-wider uppercase">Notre Expertise</span>
            <h1 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight mt-2">
              Prestations & Services Informatiques
            </h1>
            <p className="text-muted mt-4 text-sm md:text-base leading-relaxed">
              De la maintenance de vos postes de travail individuels au câblage réseau complet de vos locaux d'entreprise à Conakry. Profitez d'une intervention rapide et garantie.
            </p>
          </div>
        </section>

        {/* Services List Grid */}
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
                          Technique AOD
                        </span>
                        <span className="text-xs text-muted flex items-center">
                          <Clock className="w-3.5 h-3.5 mr-1" />
                          {serv.duration_estimate || serv.duration || "Rapide"}
                        </span>
                      </div>
                      
                      <h3 className="font-bold text-xl text-foreground mt-2">{serv.name}</h3>
                      <p className="text-muted text-sm leading-relaxed line-clamp-4">
                        {serv.description}
                      </p>
                    </div>

                    <div className="mt-8 pt-6 border-t border-border flex items-center justify-between">
                      <div>
                        <span className="text-xs text-muted block">Tarif estimé</span>
                        <span className="text-lg font-extrabold text-foreground">
                          à partir de {((serv.price_from ?? serv.base_price ?? 0)).toLocaleString()} {serv.currency ?? 'GNF'}
                        </span>
                      </div>
                      <Link
                        href={`/services/${serv.slug}`}
                        className="flex items-center space-x-1.5 bg-primary text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-md hover:bg-primary-hover transition-colors"
                      >
                        <span>Détails</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* METHODOLOGY SECTION */}
        <section className="py-20 bg-background dark:bg-slate-900/50 border-y border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-primary text-sm font-bold tracking-wider uppercase">Processus</span>
              <h2 className="text-3xl font-display font-extrabold tracking-tight mt-2">
                Comment nous travaillons ?
              </h2>
              <p className="text-muted mt-3 text-sm">
                Une méthodologie rigoureuse pour garantir la réussite de vos installations.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {steps.map((st) => (
                <div key={st.num} className="bg-card border border-border p-6 rounded-2xl relative shadow-sm">
                  <span className="text-4xl font-extrabold text-primary/10 absolute top-4 right-4 font-display">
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

        {/* CALL TO ACTION */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 text-center space-y-6">
            <h2 className="text-3xl font-display font-extrabold">Un besoin technique particulier ?</h2>
            <p className="text-muted text-sm leading-relaxed max-w-xl mx-auto">
              Nos ingénieurs étudient également vos demandes spécifiques (serveurs dédiés, solutions cloud, intégration logicielle). Remplissez notre formulaire de devis personnalisé.
            </p>
            <div className="pt-4 flex flex-col sm:flex-row justify-center items-center gap-4">
              <Link
                href="/contact?type=devis"
                className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-primary text-white hover:bg-primary-hover px-8 py-4 rounded-xl font-bold shadow-lg transition-all"
              >
                <FileText className="w-5 h-5" />
                <span>Demander un Devis en Ligne</span>
              </Link>
              <a
                href="https://wa.me/224629195203"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto flex items-center justify-center space-x-2 border border-border bg-card text-foreground hover:bg-foreground/5 px-8 py-4 rounded-xl font-bold transition-all"
              >
                <HelpCircle className="w-5 h-5" />
                <span>Discuter avec un Expert</span>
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
