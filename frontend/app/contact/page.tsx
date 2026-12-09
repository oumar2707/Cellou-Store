"use client";

import { API_BASE_URL } from "../../utils/config";
import { getRecaptchaToken } from "../../utils/recaptcha";
import { apiErrorMessage } from "../../utils/errors";
import { useSiteSettings } from "../../components/SiteSettingsContext";
import { STORE, telHref, telegramHref, whatsappHref } from "../../utils/site";
import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Send, AlertCircle, Phone, Mail, MapPin, Clock } from "lucide-react";

import Header from "../../components/Header";
import Footer from "../../components/Footer";
import WhatsAppButton from "../../components/WhatsAppButton";
import WhatsAppIcon from "../../components/WhatsAppIcon";
import TelegramIcon from "../../components/TelegramIcon";
import { useToast } from "../../components/ToastContext";
import { useI18n, fmt } from "../../components/LanguageContext";

type FormType = "contact" | "devis";

function ContactContent() {
  const searchParams = useSearchParams();
  const site = useSiteSettings();
  const [activeTab, setActiveTab] = useState<FormType>("contact");
  const toast = useToast();
  const { t } = useI18n();
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  // Formulaire de devis
  const [quoteForm, setQuoteForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    message: "",
    product_id: null as number | null,
    service_id: null as number | null,
  });

  // Formulaire de contact
  const [contactForm, setContactForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  // Onglet actif et préremplissage depuis l'URL
  useEffect(() => {
    const type = searchParams.get("type");
    const productId = searchParams.get("product");
    const serviceId = searchParams.get("service");

    if (type === "devis") {
      setActiveTab("devis");
      if (productId) setQuoteForm((f) => ({ ...f, product_id: parseInt(productId) }));
      if (serviceId) setQuoteForm((f) => ({ ...f, service_id: parseInt(serviceId) }));
    }
  }, [searchParams]);

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");
    try {
      const recaptcha_token = await getRecaptchaToken("quote");
      const res = await fetch(`${API_BASE_URL}/leads/quotes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...quoteForm, recaptcha_token }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(apiErrorMessage(err.detail, t.contact.quoteError));
      }
      setStatus("idle");
      toast.success(t.contact.quoteSentTitle, t.contact.quoteSentText);
      setQuoteForm({ full_name: "", email: "", phone: "", message: "", product_id: null, service_id: null });
    } catch (err: any) {
      setStatus("error");
      setErrorMessage(err.message || t.contact.unexpectedError);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");
    try {
      const recaptcha_token = await getRecaptchaToken("contact");
      const res = await fetch(`${API_BASE_URL}/leads/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...contactForm, recaptcha_token }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(apiErrorMessage(err.detail, t.contact.messageError));
      }
      setStatus("idle");
      toast.success(t.contact.messageSentTitle, t.contact.messageSentText);
      setContactForm({ full_name: "", email: "", phone: "", subject: "", message: "" });
    } catch (err: any) {
      setStatus("error");
      setErrorMessage(err.message || t.contact.unexpectedError);
    }
  };

  return (
    <>
      <Header />
      <main className="flex-grow pt-24 pb-20 bg-background text-foreground">
        {/* Banner */}
        <section className="bg-background dark:bg-card/50 py-14 border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="text-primary text-sm font-bold tracking-wider uppercase">{t.contact.kicker}</span>
            <h1 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight mt-2">
              {t.contact.title}
            </h1>
            <p className="text-muted mt-4 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
              {t.contact.intro}
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              {/* Contact info sidebar */}
              <aside className="space-y-6">
                <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-5">
                  <h2 className="font-bold text-lg border-b border-border pb-3">{t.contact.details}</h2>

                  {[site.phone, site.phoneSecondary].filter(Boolean).map((phone) => (
                    <a key={phone} href={telHref(phone)} className="flex items-start space-x-3 group">
                      <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
                        <Phone className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div>
                        <span className="text-xs text-muted block">{t.contact.phone}</span>
                        <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                          {phone}
                        </span>
                      </div>
                    </a>
                  ))}

                  <a href={`mailto:${site.email}`} className="flex items-start space-x-3 group">
                    <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
                      <Mail className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs text-muted block">{t.contact.email}</span>
                      <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors break-all">
                        {site.email}
                      </span>
                    </div>
                  </a>

                  <div className="flex items-start space-x-3">
                    <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
                      <MapPin className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <span className="text-xs text-muted block">{t.contact.address}</span>
                      <span className="text-sm font-semibold text-foreground">{site.address}</span>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
                      <Clock className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <span className="text-xs text-muted block">{t.contact.hours}</span>
                      <span className="text-sm font-semibold text-foreground">{site.hours}</span>
                    </div>
                  </div>
                </div>

                {/* WhatsApp fast-contact */}
                <a
                  href={whatsappHref(site.whatsapp, fmt(t.whatsapp.questionMessage, { store: STORE.name }))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center space-x-2 bg-[#25D366] hover:bg-[#20ba5a] text-white py-4 rounded-2xl font-bold shadow-md shadow-green-500/20 transition-all w-full"
                >
                  <WhatsAppIcon className="w-5 h-5" />
                  <span>{t.contact.writeWhatsapp}</span>
                </a>

                <a
                  href={telegramHref(site.telegram)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center space-x-2 bg-[#229ED9] hover:bg-[#1c8cc2] text-white py-4 rounded-2xl font-bold shadow-md shadow-sky-500/20 transition-all w-full"
                >
                  <TelegramIcon className="w-5 h-5" />
                  <span>{t.contact.writeTelegram}</span>
                </a>
              </aside>

              {/* Forms panel */}
              <div className="lg:col-span-2">
                {/* Tab switcher */}
                <div className="flex gap-2 mb-8 bg-card border border-border p-1.5 rounded-2xl w-full sm:w-fit">
                  <button
                    type="button"
                    aria-pressed={activeTab === "contact"}
                    onClick={() => { setActiveTab("contact"); setStatus("idle"); }}
                    className={`flex-1 sm:flex-none px-4 sm:px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                      activeTab === "contact"
                        ? "bg-primary text-white shadow-md"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {t.contact.contactTab}
                  </button>
                  <button
                    type="button"
                    aria-pressed={activeTab === "devis"}
                    onClick={() => { setActiveTab("devis"); setStatus("idle"); }}
                    className={`flex-1 sm:flex-none px-4 sm:px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                      activeTab === "devis"
                        ? "bg-primary text-white shadow-md"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {t.contact.quoteTab}
                  </button>
                </div>


                {/* Error message */}
                {status === "error" && (
                  <div role="alert" className="flex items-center space-x-3 bg-red-500/10 border border-red-500/20 text-red-500 px-5 py-4 rounded-2xl mb-6 text-sm font-semibold">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Contact Form */}
                {activeTab === "contact" && (
                  <form onSubmit={handleContactSubmit} className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-sm space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="contact-name" className="block text-xs font-bold text-foreground mb-1.5">
                          {t.contact.fullName} <span className="text-red-400">*</span>
                        </label>
                        <input
                          id="contact-name"
                          autoComplete="name"
                          type="text" required
                          placeholder={t.contact.namePlaceholder}
                          value={contactForm.full_name}
                          onChange={(e) => setContactForm((f) => ({ ...f, full_name: e.target.value }))}
                          className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm placeholder-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-phone" className="block text-xs font-bold text-foreground mb-1.5">
                          {t.contact.phone}
                        </label>
                        <input
                          id="contact-phone"
                          autoComplete="tel"
                          type="tel"
                          placeholder="+224 6XX XX XX XX"
                          value={contactForm.phone}
                          onChange={(e) => setContactForm((f) => ({ ...f, phone: e.target.value }))}
                          className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm placeholder-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-bold text-foreground mb-1.5">
                        {t.contact.emailLabel} <span className="text-red-400">*</span>
                      </label>
                      <input
                          id="contact-email"
                          autoComplete="email"
                        type="email" required
                        placeholder={t.contact.emailPlaceholder}
                        value={contactForm.email}
                        onChange={(e) => setContactForm((f) => ({ ...f, email: e.target.value }))}
                        className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm placeholder-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-subject" className="block text-xs font-bold text-foreground mb-1.5">
                        {t.contact.subject} <span className="text-red-400">*</span>
                      </label>
                      <input
                          id="contact-subject"
                        type="text" required
                        placeholder={t.contact.subjectPlaceholder}
                        value={contactForm.subject}
                        onChange={(e) => setContactForm((f) => ({ ...f, subject: e.target.value }))}
                        className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm placeholder-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-message" className="block text-xs font-bold text-foreground mb-1.5">
                        {t.contact.message} <span className="text-red-400">*</span>
                      </label>
                      <textarea
                          id="contact-message"
                        required rows={5}
                        placeholder={t.contact.messagePlaceholder}
                        value={contactForm.message}
                        onChange={(e) => setContactForm((f) => ({ ...f, message: e.target.value }))}
                        className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm placeholder-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={status === "loading"}
                      className="w-full flex items-center justify-center space-x-2 bg-primary text-white hover:bg-primary-hover py-4 rounded-xl font-bold shadow-md shadow-primary/20 transition-all disabled:opacity-60"
                    >
                      {status === "loading" ? (
                        <span className="flex items-center space-x-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>{t.contact.sending}</span>
                        </span>
                      ) : (
                        <>
                          <Send className="w-4 h-4 rtl:-scale-x-100" />
                          <span>{t.contact.sendMessage}</span>
                        </>
                      )}
                    </button>
                  </form>
                )}

                {/* Quote Request Form */}
                {activeTab === "devis" && (
                  <form onSubmit={handleQuoteSubmit} className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-sm space-y-5">
                    <div className="bg-primary/5 border border-primary/20 rounded-xl px-4 py-3 text-xs text-primary font-semibold">
                      {t.contact.quoteHint}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="quote-name" className="block text-xs font-bold text-foreground mb-1.5">
                          {t.contact.fullName} <span className="text-red-400">*</span>
                        </label>
                        <input
                          id="quote-name"
                          autoComplete="name"
                          type="text" required
                          placeholder={t.contact.namePlaceholder}
                          value={quoteForm.full_name}
                          onChange={(e) => setQuoteForm((f) => ({ ...f, full_name: e.target.value }))}
                          className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm placeholder-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                      </div>
                      <div>
                        <label htmlFor="quote-phone" className="block text-xs font-bold text-foreground mb-1.5">
                          {t.contact.phone} <span className="text-red-400">*</span>
                        </label>
                        <input
                          id="quote-phone"
                          autoComplete="tel"
                          type="tel" required
                          placeholder="+224 6XX XX XX XX"
                          value={quoteForm.phone}
                          onChange={(e) => setQuoteForm((f) => ({ ...f, phone: e.target.value }))}
                          className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm placeholder-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="quote-email" className="block text-xs font-bold text-foreground mb-1.5">
                        {t.contact.emailLabel} <span className="text-red-400">*</span>
                      </label>
                      <input
                          id="quote-email"
                          autoComplete="email"
                        type="email" required
                        placeholder={t.contact.emailPlaceholder}
                        value={quoteForm.email}
                        onChange={(e) => setQuoteForm((f) => ({ ...f, email: e.target.value }))}
                        className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm placeholder-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    {quoteForm.product_id && (
                      <div className="bg-card border border-border rounded-xl px-4 py-2.5 text-xs text-muted">
                        <span className="text-primary font-bold">{t.contact.selectedProduct}</span> {fmt(t.contact.productRef, { id: quoteForm.product_id })}
                        <button type="button" className="ms-2 text-red-400 hover:underline" onClick={() => setQuoteForm(f => ({...f, product_id: null}))}>{t.contact.remove}</button>
                      </div>
                    )}
                    <div>
                      <label htmlFor="quote-message" className="block text-xs font-bold text-foreground mb-1.5">
                        {t.contact.needDescription} <span className="text-red-400">*</span>
                      </label>
                      <textarea
                          id="quote-message"
                        required rows={5}
                        placeholder={t.contact.needPlaceholder}
                        value={quoteForm.message}
                        onChange={(e) => setQuoteForm((f) => ({ ...f, message: e.target.value }))}
                        className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm placeholder-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={status === "loading"}
                      className="w-full flex items-center justify-center space-x-2 bg-primary text-white hover:bg-primary-hover py-4 rounded-xl font-bold shadow-md shadow-primary/20 transition-all disabled:opacity-60"
                    >
                      {status === "loading" ? (
                        <span className="flex items-center space-x-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>{t.contact.sending}</span>
                        </span>
                      ) : (
                        <>
                          <Send className="w-4 h-4 rtl:-scale-x-100" />
                          <span>{t.contact.sendQuote}</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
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

export default function ContactPage() {
  const { t } = useI18n();
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center text-foreground font-bold">{t.common.loading}</div>}>
      <ContactContent />
    </Suspense>
  );
}
