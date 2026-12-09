"use client";

import React, { useState, useEffect } from "react";
import { Search, ChevronDown, ChevronUp, HelpCircle } from "lucide-react";

import Header from "../../components/Header";
import Footer from "../../components/Footer";
import WhatsAppButton from "../../components/WhatsAppButton";
import { getFAQ } from "../../utils/api";
import { useSiteSettings } from "../../components/SiteSettingsContext";
import { STORE, whatsappHref } from "../../utils/site";
import WhatsAppIcon from "../../components/WhatsAppIcon";
import { useI18n, fmt } from "../../components/LanguageContext";

export default function FAQPage() {
  const [faqs, setFaqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const site = useSiteSettings();
  const { t } = useI18n();
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    async function loadFaqs() {
      try {
        const data = await getFAQ();
        setFaqs(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error loading FAQs", err);
      } finally {
        setLoading(false);
      }
    }
    loadFaqs();
  }, []);

  const toggleAccordion = (id: number) => {
    if (expandedId === id) {
      setExpandedId(null);
    } else {
      setExpandedId(id);
    }
  };

  const filteredFaqs = faqs.filter((item) => {
    const term = searchTerm.toLowerCase();
    return (
      item.question.toLowerCase().includes(term) ||
      item.answer.toLowerCase().includes(term)
    );
  });

  return (
    <>
      <Header />
      <main className="flex-grow pt-24 pb-20 bg-background text-foreground">
        {/* Banner */}
        <section className="bg-background dark:bg-card/50 py-16 border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
            <span className="text-primary text-sm font-bold tracking-wider uppercase">{t.faq.kicker}</span>
            <h1 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight mt-2 flex items-center justify-center">
              <HelpCircle className="w-8 h-8 me-3 text-primary" />
              {t.faq.title}
            </h1>
            <p className="text-muted mt-4 text-sm md:text-base leading-relaxed">
              {t.faq.intro}
            </p>
          </div>
        </section>

        {/* FAQs content */}
        <section className="py-20">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            {/* Instant Filter */}
            <div className="relative mb-10">
              <Search className="w-5 h-5 absolute start-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                type="search"
                aria-label={t.faq.searchAria}
                placeholder={t.faq.searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-card border border-border rounded-2xl ps-12 pe-4 py-3.5 text-sm placeholder-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary shadow-sm"
              />
            </div>

            {loading ? (
              <div className="space-y-4">
                {Array(4).fill(0).map((_, i) => (
                  <div key={i} className="h-16 bg-card border border-border rounded-2xl animate-pulse"></div>
                ))}
              </div>
            ) : filteredFaqs.length === 0 ? (
              <div className="text-center py-12 bg-card border border-border rounded-2xl p-6">
                <p className="text-muted text-sm">{t.faq.noResults}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredFaqs.map((faq) => {
                  const isOpen = expandedId === faq.id;
                  return (
                    <div
                      key={faq.id}
                      className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm transition-all"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`faq-${faq.id}`}
                        onClick={() => toggleAccordion(faq.id)}
                        className="w-full px-4 sm:px-6 py-5 flex items-center justify-between text-left hover:bg-foreground/5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <span className="font-bold text-sm md:text-base text-foreground leading-snug">
                          {faq.question}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-5 h-5 text-primary shrink-0 ms-4" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-muted shrink-0 ms-4" />
                        )}
                      </button>

                      {isOpen && (
                        <div id={`faq-${faq.id}`} className="px-4 sm:px-6 pb-5 pt-1 text-sm text-muted leading-relaxed border-t border-border/5 bg-background/50 dark:bg-card/30">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Custom CTA panel */}
            <div className="bg-gradient-to-br from-primary/5 to-indigo-500/5 border border-primary/20 rounded-2xl p-6 md:p-8 text-center space-y-4 mt-16">
              <h3 className="font-bold text-lg">{t.faq.ctaTitle}</h3>
              <p className="text-muted text-xs md:text-sm max-w-lg mx-auto">
                {t.faq.ctaText}
              </p>
              <div className="pt-2">
                <a
                  href={whatsappHref(site.whatsapp, fmt(t.whatsapp.questionMessage, { store: STORE.name }))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 bg-[#25D366] hover:bg-[#20ba5a] text-white px-6 py-3 rounded-xl text-sm font-bold shadow-md shadow-green-500/10 transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>{t.faq.ctaButton}</span>
                </a>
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
