"use client";

import { API_BASE_URL } from "../utils/config";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, Send, AlertCircle, Clock } from "lucide-react";
import Logo from "./Logo";
import { useSiteSettings } from "./SiteSettingsContext";
import { STORE, telHref, telegramHref } from "../utils/site";
import TelegramIcon from "./TelegramIcon";
import StoreMap from "./StoreMap";
import { getCategories } from "../utils/api";
import { apiErrorMessage } from "../utils/errors";
import { useToast } from "./ToastContext";
import { useI18n, fmt } from "./LanguageContext";

export default function Footer() {
  const [email, setEmail] = useState("");
  const toast = useToast();
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const site = useSiteSettings();
  const { t } = useI18n();
  const [categories, setCategories] = useState<{ name: string; slug: string }[]>([]);

  useEffect(() => {
    getCategories().then((cats) => setCategories(Array.isArray(cats) ? cats : []));
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus("loading");
    setErrorMessage("");

    try {
      const res = await fetch(`${API_BASE_URL}/leads/newsletter`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(apiErrorMessage(err.detail, t.footer.genericError));
      }

      setStatus("idle");
      setEmail("");
      toast.success(t.footer.subscribedTitle, t.footer.subscribedText);
    } catch (err: unknown) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : t.footer.subscribeFailed);
    }
  };

  return (
    <footer className="bg-secondary text-white border-t border-white/5 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand Info */}
          <div>
            <Link href="/" className="inline-block mb-3" aria-label={t.common.homeAria}>
              <Logo variant="light" />
            </Link>
            <p className="text-accent text-sm font-bold mb-2">{t.store.slogan}</p>
            <p className="text-gray-300 text-sm mb-6 leading-relaxed">
              {fmt(t.footer.intro, { city: STORE.city })} {t.store.tagline}
            </p>
            <div className="space-y-3">
              {[site.phone, site.phoneSecondary].filter(Boolean).map((phone) => (
                <a
                  key={phone}
                  href={telHref(phone)}
                  className="flex items-center space-x-3 text-sm text-gray-300 hover:text-accent transition-colors"
                >
                  <Phone className="w-4 h-4 text-accent" aria-hidden="true" />
                  <span>{phone}</span>
                </a>
              ))}
              <a
                href={`mailto:${site.email}`}
                className="flex items-center space-x-3 text-sm text-gray-300 hover:text-accent transition-colors break-all"
              >
                <Mail className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                <span>{site.email}</span>
              </a>
              <a
                href={telegramHref(site.telegram)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-3 text-sm text-gray-300 hover:text-accent transition-colors"
              >
                <TelegramIcon className="w-4 h-4 text-accent shrink-0" />
                <span>Telegram</span>
              </a>
              <div className="flex items-start space-x-3 text-sm text-gray-300">
                <MapPin className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
                <span>{site.address}</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-gray-300">
                <Clock className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                <span>{site.hours}</span>
              </div>
            </div>
          </div>

          {/* Catalog */}
          <div>
            <h2 className="text-lg font-bold font-display mb-4 text-white">{t.footer.ourProducts}</h2>
            <ul className="space-y-2.5 text-sm text-gray-300">
              {categories.length > 0 ? (
                categories.slice(0, 8).map((cat) => (
                  <li key={cat.slug}>
                    <Link href={`/boutique?category=${cat.slug}`} className="hover:text-accent transition-colors">
                      {cat.name}
                    </Link>
                  </li>
                ))
              ) : (
                <li>
                  <Link href="/boutique" className="hover:text-accent transition-colors">
                    {t.footer.allCatalog}
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Quick links */}
          <div>
            <h2 className="text-lg font-bold font-display mb-4 text-white">{t.footer.info}</h2>
            <ul className="space-y-2.5 text-sm text-gray-300">
              <li><Link href="/promotions" className="hover:text-accent transition-colors">{t.footer.promotions}</Link></li>
              <li><Link href="/blog" className="hover:text-accent transition-colors">{t.footer.blog}</Link></li>
              <li><Link href="/faq" className="hover:text-accent transition-colors">{t.footer.faq}</Link></li>
              <li><Link href="/contact" className="hover:text-accent transition-colors">{t.footer.contact}</Link></li>
              <li><Link href="/compte" className="hover:text-accent transition-colors">{t.footer.account}</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h2 className="text-lg font-bold font-display mb-4 text-white">{t.footer.newsletter}</h2>
            <p className="text-gray-300 text-sm mb-4 leading-relaxed">
              {t.footer.newsletterText}
            </p>
            <form onSubmit={handleSubscribe} className="relative">
              <label htmlFor="newsletter-email" className="sr-only">{t.footer.emailLabel}</label>
              <input
                id="newsletter-email"
                type="email"
                required
                placeholder={t.footer.emailPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={status === "loading"}
                className="w-full bg-white/5 border border-white/10 rounded-xl ps-4 pe-12 py-3 text-sm placeholder-gray-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-white disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="absolute end-1.5 top-1.5 bg-primary text-white p-1.5 rounded-lg hover:bg-primary-hover transition-colors disabled:opacity-50"
                aria-label={t.footer.subscribe}
              >
                <Send className="w-4 h-4 rtl:-scale-x-100" />
              </button>
            </form>


            {status === "error" && (
              <p className="flex items-center text-red-400 text-xs mt-3 space-x-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errorMessage}</span>
              </p>
            )}
          </div>
        </div>

        {/* Plan d'accès */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          <div>
            <h2 className="text-lg font-bold font-display mb-2 text-white">{t.footer.findUs}</h2>
            <p className="text-gray-300 text-sm leading-relaxed">{site.address}</p>
          </div>
          <StoreMap className="h-56 lg:col-span-2" />
        </div>

        <hr className="border-white/5 my-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-400 text-center sm:text-start">
          <p>© {new Date().getFullYear()} {STORE.name} — {t.store.tagline} {t.footer.rights}</p>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-2 sm:mt-0">
            <Link href="/mentions-legales" className="hover:underline">
              {t.footer.legal}
            </Link>
            <Link href="/confidentialite" className="hover:underline">
              {t.footer.privacy}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
