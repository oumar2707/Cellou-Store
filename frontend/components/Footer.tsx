"use client";

import { API_BASE_URL } from "../utils/config";
import React, { useState } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, Send, CheckCircle2, AlertCircle } from "lucide-react";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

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
        throw new Error("Une erreur s'est produite. Veuillez réessayer.");
      }

      setStatus("success");
      setEmail("");
    } catch (err: any) {
      setStatus("error");
      setErrorMessage(err.message || "Impossible de s'abonner.");
    }
  };

  return (
    <footer className="bg-secondary text-white border-t border-white/5 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand Info */}
          <div>
            <Link href="/" className="inline-block mb-4">
              <span className="text-2xl font-display font-extrabold tracking-tight">
                <span className="text-primary">AOD</span>{" "}
                <span className="text-white">Mobile</span>
              </span>
            </Link>
            <p className="text-gray-400 text-sm mb-6 leading-relaxed">
              Votre partenaire technologique de confiance à Conakry. Vente de smartphones, équipements informatiques et configurations réseaux sur-mesure.
            </p>
            <div className="space-y-3">
              <a
                href="tel:+224629195203"
                className="flex items-center space-x-3 text-sm text-gray-400 hover:text-primary transition-colors"
              >
                <Phone className="w-4 h-4 text-primary" />
                <span>+224 629 19 52 03</span>
              </a>
              <a
                href="mailto:contact@aodmobileconnect.com"
                className="flex items-center space-x-3 text-sm text-gray-400 hover:text-primary transition-colors"
              >
                <Mail className="w-4 h-4 text-primary" />
                <span>contact@aodmobileconnect.com</span>
              </a>
              <div className="flex items-start space-x-3 text-sm text-gray-400">
                <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <span>Kaloum, Conakry, République de Guinée</span>
              </div>
            </div>
          </div>

          {/* Catalog / Quick links */}
          <div>
            <h4 className="text-lg font-bold font-display mb-4 text-white">Nos Produits</h4>
            <ul className="space-y-2.5 text-sm text-gray-400">
              <li>
                <Link href="/boutique?category=smartphones" className="hover:text-primary transition-colors">
                  Smartphones & Tablettes
                </Link>
              </li>
              <li>
                <Link href="/boutique?category=ordinateurs" className="hover:text-primary transition-colors">
                  Ordinateurs & Laptop
                </Link>
              </li>
              <li>
                <Link href="/boutique?category=accessoires" className="hover:text-primary transition-colors">
                  Accessoires Informatiques
                </Link>
              </li>
              <li>
                <Link href="/boutique?category=reseaux" className="hover:text-primary transition-colors">
                  Routeurs & Solutions Wi-Fi
                </Link>
              </li>
            </ul>
          </div>

          {/* Services Quick links */}
          <div>
            <h4 className="text-lg font-bold font-display mb-4 text-white">Nos Services</h4>
            <ul className="space-y-2.5 text-sm text-gray-400">
              <li>
                <Link href="/services#maintenance" className="hover:text-primary transition-colors">
                  Maintenance Informatique
                </Link>
              </li>
              <li>
                <Link href="/services#reseaux" className="hover:text-primary transition-colors">
                  Réseaux & Sécurité
                </Link>
              </li>
              <li>
                <Link href="/services#web" className="hover:text-primary transition-colors">
                  Création de Sites Web
                </Link>
              </li>
              <li>
                <Link href="/services#logiciel" className="hover:text-primary transition-colors">
                  Développement Logiciel
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-lg font-bold font-display mb-4 text-white">Newsletter</h4>
            <p className="text-gray-400 text-sm mb-4 leading-relaxed">
              Inscrivez-vous pour recevoir nos dernières offres, arrivages de matériel et conseils technologiques.
            </p>
            <form onSubmit={handleSubscribe} className="relative">
              <input
                type="email"
                required
                placeholder="Votre adresse email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={status === "loading"}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm placeholder-gray-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-white disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="absolute right-1.5 top-1.5 bg-primary text-white p-1.5 rounded-lg hover:bg-primary-hover transition-colors disabled:opacity-50"
                aria-label="S'abonner"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            {status === "success" && (
              <p className="flex items-center text-green-400 text-xs mt-3 space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Inscription réussie ! Merci.</span>
              </p>
            )}

            {status === "error" && (
              <p className="flex items-center text-red-400 text-xs mt-3 space-x-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errorMessage}</span>
              </p>
            )}
          </div>
        </div>

        <hr className="border-white/5 my-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500">
          <p>© {new Date().getFullYear()} AOD Mobile Connect & Tech. Tous droits réservés.</p>
          <div className="flex space-x-4 mt-4 sm:mt-0">
            <Link href="/legal" className="hover:underline">
              Mentions Légales
            </Link>
            <Link href="/privacy" className="hover:underline">
              Politique de Confidentialité
            </Link>
            <Link href="/admin/login" className="hover:underline text-primary">
              Espace Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
