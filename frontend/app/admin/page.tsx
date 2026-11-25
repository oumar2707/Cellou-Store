"use client";

import { API_BASE_URL } from "../../utils/config";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  ShoppingBag, Users, ArrowRight, AlertTriangle, 
  Sparkles, DollarSign, ShoppingCart, UserCheck, Inbox, Tag, Wrench, ShieldAlert
} from "lucide-react";
import { useAuth } from "../../components/AuthContext";
import AdminStatCard from "../../components/admin/AdminStatCard";

export default function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStats() {
      if (!token) return;
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_BASE_URL}/stats/`, {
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

  return (
    <div className="space-y-8 text-foreground">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold tracking-tight">Tableau de Bord Administrateur</h1>
          <p className="text-muted text-xs mt-1">
            Suivi des ventes et de l'activité de Cellou Store.
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-card dark:bg-white/5 border border-border dark:border-white/10 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-foreground/80">
          <Sparkles className="w-3.5 h-3.5 text-primary animate-pulse" />
          <span>Données en temps réel</span>
        </div>
      </div>

      {error && (
        <div className="flex items-center space-x-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-xl text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <AdminStatCard
          title="Chiffre d'Affaires"
          value={`${Number(stats?.revenue?.total || 0).toLocaleString("fr-FR")} GNF`}
          change={stats?.revenue?.growth ?? undefined}
          periodLabel="Volume total encaissé"
          icon={<DollarSign className="w-5 h-5 text-emerald-400" />}
          colorClass="bg-emerald-500/10 border-emerald-500/20"
          loading={loading}
        />
        <AdminStatCard
          title="Commandes Validées"
          value={stats?.orders?.total || 0}
          change={stats?.orders?.growth ?? undefined}
          periodLabel="Ventes e-commerce"
          icon={<ShoppingCart className="w-5 h-5 text-primary" />}
          colorClass="bg-primary/10 border-primary/20"
          loading={loading}
        />
        <AdminStatCard
          title="Clients Enregistrés"
          value={stats?.customers?.total || 0}
          change={stats?.customers?.growth ?? undefined}
          periodLabel="Base clients actifs"
          icon={<UserCheck className="w-5 h-5 text-indigo-400" />}
          colorClass="bg-indigo-500/10 border-indigo-500/20"
          loading={loading}
        />
        <AdminStatCard
          title="Stock Faible & Ruptures"
          value={`${stats?.products?.out_of_stock || 0} Rupture(s)`}
          periodLabel={`${stats?.products?.low_stock || 0} article(s) à réapprovisionner`}
          icon={<AlertTriangle className="w-5 h-5 text-amber-400" />}
          colorClass="bg-amber-500/10 border-amber-500/20"
          loading={loading}
        />
      </div>

      {/* Secondary Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Category distribution */}
        <div className="bg-card dark:bg-white/5 border border-border dark:border-white/5 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-border dark:border-white/5 pb-3">
            <h3 className="font-bold text-sm flex items-center space-x-2">
              <Tag className="w-4 h-4 text-primary" />
              <span>Répartition du Catalogue</span>
            </h3>
            <Link href="/admin/categories" className="text-xs text-primary hover:underline">
              Gérer
            </Link>
          </div>

          <div className="space-y-4">
            {loading ? (
              Array(4).fill(0).map((_, i) => (
                <div key={i} className="h-8 bg-card dark:bg-white/5 rounded animate-pulse" />
              ))
            ) : stats?.category_distribution?.length === 0 ? (
              <p className="text-muted text-xs py-4 text-center">Aucune catégorie répertoriée.</p>
            ) : (
              stats?.category_distribution?.map((cat: any) => {
                const totalProds = stats?.products?.total || 1;
                const pct = Math.round((cat.count / totalProds) * 100) || 0;
                return (
                  <div key={cat.id} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-foreground/80">{cat.name}</span>
                      <span className="text-muted">{cat.count} produits ({pct}%)</span>
                    </div>
                    <div className="h-2 w-full bg-foreground/5 dark:bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Recent Quote Requests */}
        <div className="lg:col-span-2 bg-card dark:bg-white/5 border border-border dark:border-white/5 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-border dark:border-white/5 pb-3">
            <h3 className="font-bold text-sm flex items-center space-x-2">
              <Inbox className="w-4 h-4 text-emerald-400" />
              <span>Demandes de Devis Récentes</span>
            </h3>
            <Link href="/admin/leads" className="text-xs text-primary hover:underline flex items-center">
              <span>Voir tout</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>

          <div className="space-y-3">
            {loading ? (
              Array(4).fill(0).map((_, i) => (
                <div key={i} className="h-14 bg-card dark:bg-white/5 rounded-xl animate-pulse" />
              ))
            ) : stats?.recent_quotes?.length === 0 ? (
              <p className="text-muted text-xs py-8 text-center">Aucune demande de devis enregistrée.</p>
            ) : (
              stats?.recent_quotes?.map((q: any) => (
                <div
                  key={q.id}
                  className="bg-card dark:bg-white/5 hover:bg-foreground/10 dark:hover:bg-white/10 border border-border dark:border-white/5 p-4 rounded-xl flex items-center justify-between text-xs transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-foreground">{q.full_name}</span>
                      <span className="text-muted">({q.phone})</span>
                    </div>
                    <p className="text-muted">
                      Demande : <span className="text-primary font-semibold">{q.product_name || q.service_name || "Générale"}</span>
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      q.status === "nouveau" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    }`}>
                      {q.status === "nouveau" ? "Nouveau" : q.status}
                    </span>
                    <p className="text-muted text-[10px]">
                      {q.created_at ? new Date(q.created_at).toLocaleDateString() : ""}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
