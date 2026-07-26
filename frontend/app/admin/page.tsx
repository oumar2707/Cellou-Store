"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Inbox, FileText, ShoppingBag, Wrench, Users, 
  ArrowRight, Clock, MessageSquare, AlertCircle, Sparkles
} from "lucide-react";
import { useAuth } from "../../components/AuthContext";

export default function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState<any>({
    quotes_count: 0,
    contacts_count: 0,
    products_count: 0,
    services_count: 0,
    subscribers_count: 0,
    recent_quotes: [],
    recent_contacts: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStats() {
      if (!token) return;
      setLoading(true);
      setError("");
      try {
        const res = await fetch("http://localhost:8000/api/v1/stats/", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        } else {
          throw new Error("Impossible de charger les statistiques.");
        }
      } catch (err: any) {
        console.error(err);
        setError(err.message || "Erreur de connexion avec le serveur.");
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, [token]);

  const cards = [
    {
      title: "Demandes de Devis",
      value: stats.quotes_count,
      desc: "Demandes clients enregistrées",
      icon: <FileText className="w-5 h-5 text-primary" />,
      color: "bg-primary/10 border-primary/20",
      link: "/admin/leads?tab=quotes"
    },
    {
      title: "Messages de Contact",
      value: stats.contacts_count,
      desc: "Formulaires de contact reçus",
      icon: <MessageSquare className="w-5 h-5 text-emerald-500" />,
      color: "bg-emerald-500/10 border-emerald-500/20",
      link: "/admin/leads?tab=contacts"
    },
    {
      title: "Produits en Boutique",
      value: stats.products_count,
      desc: "Appareils et accessoires référencés",
      icon: <ShoppingBag className="w-5 h-5 text-indigo-500" />,
      color: "bg-indigo-500/10 border-indigo-500/20",
      link: "/admin/products"
    },
    {
      title: "Prestations Actives",
      value: stats.services_count,
      desc: "Services informatiques proposés",
      icon: <Wrench className="w-5 h-5 text-amber-500" />,
      color: "bg-amber-500/10 border-amber-500/20",
      link: "/admin/services"
    }
  ];

  return (
    <div className="space-y-8 text-white">
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold tracking-tight">Tableau de bord</h1>
          <p className="text-slate-400 text-xs mt-1">
            Vue globale de l'activité commerciale d'AOD Mobile Connect & Tech.
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-white/5 border border-white/10 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-300">
          <Sparkles className="w-3.5 h-3.5 text-primary animate-pulse" />
          <span>Tableau de bord connecté</span>
        </div>
      </div>

      {error && (
        <div className="flex items-center space-x-2 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error} (Vérifiez que le serveur backend tourne sur http://localhost:8000)</span>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading
          ? Array(4).fill(0).map((_, i) => (
              <div key={i} className="h-32 bg-white/5 border border-white/5 rounded-2xl animate-pulse"></div>
            ))
          : cards.map((c) => (
              <Link
                key={c.title}
                href={c.link}
                className={`p-6 rounded-2xl border bg-white/5 hover:bg-white/10 transition-all flex flex-col justify-between ${c.color} group`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">{c.title}</span>
                  <div className="p-2 rounded-xl bg-white/5 group-hover:scale-105 transition-transform">{c.icon}</div>
                </div>
                <div className="mt-4">
                  <span className="text-3xl font-extrabold font-display block">{c.value}</span>
                  <span className="text-slate-500 text-xs mt-1 block">{c.desc}</span>
                </div>
              </Link>
            ))}
      </div>

      {/* Recent Leads rows */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Quotes */}
        <div className="bg-white/5 border border-white/5 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 className="font-bold text-sm flex items-center space-x-2">
              <FileText className="w-4 h-4 text-primary" />
              <span>Demandes de Devis Récentes</span>
            </h3>
            <Link
              href="/admin/leads?tab=quotes"
              className="text-xs text-primary hover:underline flex items-center"
            >
              <span>Voir tout</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>

          <div className="space-y-3">
            {loading ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="h-14 bg-white/5 rounded-xl animate-pulse"></div>
              ))
            ) : stats.recent_quotes?.length === 0 ? (
              <p className="text-slate-500 text-xs py-4 text-center">Aucune demande de devis reçue.</p>
            ) : (
              stats.recent_quotes?.slice(0, 5).map((q: any) => (
                <div
                  key={q.id}
                  className="bg-white/5 hover:bg-white/10 border border-white/5 p-4 rounded-xl flex items-center justify-between text-xs transition-colors"
                >
                  <div className="space-y-1">
                    <span className="font-bold text-slate-200">{q.full_name}</span>
                    <div className="text-slate-400 flex space-x-3">
                      <span>{q.phone}</span>
                      <span>•</span>
                      <span>{new Date(q.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    q.status === "pending"
                      ? "bg-amber-500/10 text-amber-500"
                      : "bg-emerald-500/10 text-emerald-500"
                  }`}>
                    {q.status === "pending" ? "En attente" : "Traité"}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Contacts */}
        <div className="bg-white/5 border border-white/5 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 className="font-bold text-sm flex items-center space-x-2">
              <MessageSquare className="w-4 h-4 text-emerald-500" />
              <span>Messages de Contact Récents</span>
            </h3>
            <Link
              href="/admin/leads?tab=contacts"
              className="text-xs text-primary hover:underline flex items-center"
            >
              <span>Voir tout</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>

          <div className="space-y-3">
            {loading ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="h-14 bg-white/5 rounded-xl animate-pulse"></div>
              ))
            ) : stats.recent_contacts?.length === 0 ? (
              <p className="text-slate-500 text-xs py-4 text-center">Aucun message de contact reçu.</p>
            ) : (
              stats.recent_contacts?.slice(0, 5).map((c: any) => (
                <div
                  key={c.id}
                  className="bg-white/5 hover:bg-white/10 border border-white/5 p-4 rounded-xl flex items-center justify-between text-xs transition-colors"
                >
                  <div className="space-y-1">
                    <span className="font-bold text-slate-200">{c.full_name}</span>
                    <div className="text-slate-400 flex space-x-3">
                      <span className="truncate max-w-[150px]">{c.subject}</span>
                      <span>•</span>
                      <span>{new Date(c.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    c.status === "pending"
                      ? "bg-amber-500/10 text-amber-500"
                      : "bg-emerald-500/10 text-emerald-500"
                  }`}>
                    {c.status === "pending" ? "Nouveau" : "Répondu"}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
