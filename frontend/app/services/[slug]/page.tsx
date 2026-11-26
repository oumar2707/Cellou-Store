"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, Clock, ShieldCheck } from "lucide-react";

import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import WhatsAppButton from "../../../components/WhatsAppButton";
import { getServiceBySlug, getServices } from "../../../utils/api";
import WhatsAppIcon from "../../../components/WhatsAppIcon";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default function ServiceDetail({ params }: PageProps) {
  const { slug } = use(params);

  const [service, setService] = useState<any | null>(null);
  const [otherServices, setOtherServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadServiceData() {
      setLoading(true);
      try {
        const data = await getServiceBySlug(slug);
        if (data) {
          setService(data);
          const allServices = await getServices();
          setOtherServices(allServices.filter((s: any) => s.id !== data.id).slice(0, 3));
        } else {
          setService(null);
        }
      } catch (err) {
        console.error("Error loading service", err);
      } finally {
        setLoading(false);
      }
    }
    loadServiceData();
  }, [slug]);

  if (loading) {
    return (
      <>
        <Header />
        <main className="flex-grow pt-28 pb-20 bg-background text-foreground flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-muted text-sm">Chargement du service...</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!service) {
    return (
      <>
        <Header />
        <main className="flex-grow pt-28 pb-20 bg-background text-foreground flex items-center justify-center">
          <div className="text-center space-y-6 max-w-md px-4">
            <h1 className="text-2xl font-bold font-display">Service introuvable</h1>
            <p className="text-muted text-sm leading-relaxed">
              Le service demandé n&apos;existe pas ou a été modifié.
            </p>
            <Link
              href="/services"
              className="inline-flex items-center space-x-2 bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-md hover:bg-primary-hover transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Retourner aux services</span>
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Étapes de la prestation (valeurs par défaut sinon)
  const methodologySteps = service.methodology
    ? service.methodology.split("->").map((s: string) => s.trim())
    : [
        "Audit initial sur site ou diagnostic machine",
        "Estimation budgétaire et signature du devis",
        "Exécution technique par nos experts certifiés",
        "Contrôle qualité final et remise au client"
      ];

  const waMessage = `Bonjour Cellou Store, j'aimerais avoir plus de renseignements et commander le service suivant :\n\n- Prestation : ${service.name}\n- Tarif estimé : à partir de ${(service.price_from ?? service.base_price ?? 0).toLocaleString()} GNF\n\nMerci de me recontacter pour échanger sur mes besoins.`;
  const waUrl = `https://wa.me/224629195203?text=${encodeURIComponent(waMessage)}`;

  return (
    <>
      <Header />
      <main className="flex-grow pt-28 pb-20 bg-background text-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back button */}
          <Link
            href="/services"
            className="inline-flex items-center space-x-2 text-sm text-muted hover:text-primary mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retourner aux services</span>
          </Link>

          {/* Main layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Main content col */}
            <div className="lg:col-span-2 space-y-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full">
                  Service Technique
                </span>
                <h1 className="text-3xl md:text-4xl font-display font-extrabold tracking-tight mt-4">
                  {service.name}
                </h1>
                
                <div className="flex flex-wrap gap-6 text-sm text-muted mt-4">
                  <span className="flex items-center">
                    <Clock className="w-4 h-4 mr-1.5 text-primary" />
                    Durée d&apos;intervention : <strong className="text-foreground ml-1">{service.duration_estimate || service.duration || "Variable"}</strong>
                  </span>
                  <span className="flex items-center">
                    <ShieldCheck className="w-4 h-4 mr-1.5 text-primary" />
                    Prestation garantie Cellou Store
                  </span>
                </div>
              </div>

              {/* Service description */}
              <div className="prose dark:prose-invert max-w-none text-muted text-sm leading-relaxed space-y-4">
                <p className="text-base font-medium text-foreground">{service.short_description}</p>
                <p>{service.description}</p>
              </div>

              {/* Methodology steps */}
              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-bold text-lg mb-6 border-b border-border pb-3">
                  Déroulement de la prestation (Méthodologie)
                </h3>
                <div className="space-y-6">
                  {methodologySteps.map((step: string, index: number) => (
                    <div key={index} className="flex items-start space-x-4">
                      <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-white text-xs font-extrabold shrink-0 mt-0.5">
                        {index + 1}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{step}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar Pricing & Actions col */}
            <div className="space-y-6">
              <div className="bg-card border border-border rounded-2xl p-6 shadow-sm sticky top-28 space-y-6">
                <div>
                  <span className="text-xs text-muted block">Estimation du coût</span>
                  <span className="text-3xl font-extrabold text-foreground mt-1 block">
                    {(service.price_from ?? service.base_price ?? 0).toLocaleString()} {service.currency ?? 'GNF'}
                  </span>
                  <span className="text-xs text-muted mt-2 block">
                    Tarif indicatif de base (hors coût éventuel des pièces détachées ou frais de déplacement).
                  </span>
                </div>

                <div className="space-y-3 pt-4 border-t border-border">
                  <Link
                    href={`/contact?type=devis&service=${service.id}`}
                    className="w-full flex items-center justify-center space-x-2 bg-primary text-white hover:bg-primary-hover py-3.5 rounded-xl font-bold shadow-md transition-all"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Demander un Devis</span>
                  </Link>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center space-x-2 bg-[#25D366] hover:bg-[#20ba5a] text-white py-3.5 rounded-xl font-bold shadow-md transition-all"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>Commander via WhatsApp</span>
                  </a>
                </div>

                <div className="pt-4 border-t border-border text-center">
                  <a href="tel:+224629195203" className="text-xs font-bold text-primary hover:underline">
                    Besoin de conseils rapides ? Appelez-nous
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Other Services link */}
          {otherServices.length > 0 && (
            <div className="mt-20 border-t border-border pt-16">
              <h2 className="text-2xl font-display font-extrabold tracking-tight mb-8">
                Autres Prestations
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {otherServices.map((serv) => (
                  <div
                    key={serv.id}
                    className="bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <h3 className="font-bold text-lg text-foreground line-clamp-1">{serv.name}</h3>
                      <p className="text-muted text-xs mt-3 leading-relaxed line-clamp-2">
                        {serv.description}
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-border flex items-center justify-between">
                      <span className="text-sm font-bold text-foreground">
                        à partir de {(serv.price_from ?? serv.base_price ?? 0).toLocaleString()} GNF
                      </span>
                      <Link href={`/services/${serv.slug}`} className="text-primary text-xs font-bold hover:underline">
                        Détails
                      </Link>
                    </div>
                  </div>
                ))}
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
