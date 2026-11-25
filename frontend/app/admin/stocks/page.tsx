"use client";

import { API_BASE_URL } from "../../../utils/config";
import React, { useState, useEffect } from "react";
import { PackageCheck, AlertTriangle, PlusCircle, MinusCircle, RefreshCw, History } from "lucide-react";
import { useAuth } from "../../../components/AuthContext";
import AdminDataTable, { ColumnDef } from "../../../components/admin/AdminDataTable";
import AdminModal from "../../../components/admin/AdminModal";
import AdminToast, { ToastMessage } from "../../../components/admin/AdminToast";

interface StockAlertProduct {
  id: number;
  name: string;
  sku?: string;
  stock_quantity: number;
  min_stock_alert: number;
  is_out_of_stock: boolean;
}

interface StockMovement {
  id: number;
  product_id: number;
  product_name: string;
  change_type: string;
  quantity: number;
  reason?: string;
  user_name: string;
  created_at: string;
}

export default function AdminStocksPage() {
  const { token } = useAuth();
  const [alerts, setAlerts] = useState<StockAlertProduct[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [adjustData, setAdjustData] = useState({
    product_id: 0,
    change_type: "entry",
    quantity: 1,
    reason: ""
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: "success" | "error" | "info", title: string, message?: string) => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), type, title, message }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const fetchData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [alertsRes, movRes, prodRes] = await Promise.all([
        fetch(`${API_BASE_URL}/stocks/alerts`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/stocks/movements`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/products/admin/all`, { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (alertsRes.ok) setAlerts(await alertsRes.json());
      if (movRes.ok) setMovements(await movRes.json());
      if (prodRes.ok) {
        const pList = await prodRes.json();
        setProducts(pList);
        if (pList.length > 0 && adjustData.product_id === 0) {
          setAdjustData((prev) => ({ ...prev, product_id: pList[0].id }));
        }
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Erreur réseau", "Impossible de charger les données de stock.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    try {
      const res = await fetch(`${API_BASE_URL}/stocks/adjust`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(adjustData)
      });

      if (res.ok) {
        addToast("success", "Mouvement enregistré", "Le niveau de stock a été réajusté.");
        setIsAdjustModalOpen(false);
        fetchData();
      } else {
        const err = await res.json();
        addToast("error", "Erreur de mise à jour", err.detail || "Opération échouée.");
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Erreur réseau", "Connexion impossible.");
    }
  };

  const alertColumns: ColumnDef<StockAlertProduct>[] = [
    {
      header: "Produit",
      accessorKey: "name",
      cell: (p) => (
        <div>
          <span className="font-bold text-foreground block">{p.name}</span>
          <span className="text-[10px] text-muted font-mono">SKU: {p.sku || "-"}</span>
        </div>
      )
    },
    {
      header: "Stock Actuel",
      cell: (p) => (
        <span className={`font-extrabold ${p.is_out_of_stock ? "text-rose-400" : "text-amber-400"}`}>
          {p.stock_quantity} unité(s)
        </span>
      )
    },
    {
      header: "Seuil d'Alerte",
      cell: (p) => <span className="text-muted">{p.min_stock_alert} unités</span>
    },
    {
      header: "Statut Stock",
      cell: (p) => (
        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
          p.is_out_of_stock
            ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
        }`}>
          {p.is_out_of_stock ? "Rupture de Stock" : "Stock Faible"}
        </span>
      )
    },
    {
      header: "Action",
      cell: (p) => (
        <button
          onClick={() => {
            setAdjustData({ product_id: p.id, change_type: "entry", quantity: 10, reason: "Réapprovisionnement" });
            setIsAdjustModalOpen(true);
          }}
          className="flex items-center space-x-1 px-3 py-1 bg-primary hover:bg-primary/90 text-white font-bold rounded-lg text-xs"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Réapprovisionner</span>
        </button>
      )
    }
  ];

  const movementColumns: ColumnDef<StockMovement>[] = [
    {
      header: "Date",
      cell: (m) => <span className="text-muted">{new Date(m.created_at).toLocaleString()}</span>
    },
    {
      header: "Produit",
      cell: (m) => <span className="font-bold text-foreground">{m.product_name}</span>
    },
    {
      header: "Type",
      cell: (m) => {
        const types: Record<string, { label: string; color: string }> = {
          entry: { label: "+ Entrée", color: "bg-emerald-500/10 text-emerald-400" },
          exit: { label: "- Sortie", color: "bg-rose-500/10 text-rose-400" },
          adjustment: { label: "Ajustement", color: "bg-sky-500/10 text-sky-400" }
        };
        const t = types[m.change_type] || { label: m.change_type, color: "bg-slate-500/10 text-muted" };
        return <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.color}`}>{t.label}</span>;
      }
    },
    {
      header: "Quantité",
      cell: (m) => <span className="font-bold text-foreground">{m.quantity}</span>
    },
    {
      header: "Motif",
      cell: (m) => <span className="text-muted">{m.reason || "-"}</span>
    },
    {
      header: "Opérateur",
      cell: (m) => <span className="text-foreground/80 font-semibold">{m.user_name}</span>
    }
  ];

  return (
    <div className="space-y-6 text-foreground">
      <AdminToast toasts={toasts} onDismiss={removeToast} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold flex items-center space-x-2.5">
            <PackageCheck className="w-6 h-6 text-primary" />
            <span>Gestion des Stocks</span>
          </h1>
          <p className="text-muted text-xs mt-1">
            Supervision du niveau des stocks, mouvements d'entrées/sorties et alertes automatiques.
          </p>
        </div>
        <button
          onClick={() => setIsAdjustModalOpen(true)}
          className="flex items-center space-x-2 px-4 py-2.5 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl text-xs shadow-lg shadow-primary/20"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Saisir un Mouvement</span>
        </button>
      </div>

      {/* Stock Alerts Section */}
      <div className="space-y-4">
        <h3 className="text-base font-bold flex items-center space-x-2">
          <AlertTriangle className="w-5 h-5 text-amber-400" />
          <span>Alertes de Stock & Ruptures</span>
        </h3>
        <AdminDataTable
          data={alerts}
          columns={alertColumns}
          searchPlaceholder="Filtrer les alertes..."
          searchField="name"
          loading={loading}
        />
      </div>

      {/* Stock Movements History */}
      <div className="space-y-4 pt-4">
        <h3 className="text-base font-bold flex items-center space-x-2">
          <History className="w-5 h-5 text-sky-400" />
          <span>Historique des Mouvements de Stock</span>
        </h3>
        <AdminDataTable
          data={movements}
          columns={movementColumns}
          searchPlaceholder="Rechercher par produit..."
          searchField="product_name"
          loading={loading}
        />
      </div>

      {/* Adjust Modal */}
      <AdminModal
        isOpen={isAdjustModalOpen}
        onClose={() => setIsAdjustModalOpen(false)}
        title="Nouveau Mouvement de Stock"
        subtitle="Entrée, sortie ou ajustement manuel de stock"
      >
        <form onSubmit={handleAdjustSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-foreground/80 font-semibold mb-1">Sélectionner le Produit *</label>
            <select
              value={adjustData.product_id}
              onChange={(e) => setAdjustData({ ...adjustData, product_id: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-foreground focus:outline-none focus:border-primary"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id} className="bg-card text-foreground">
                  {p.name} (Stock actuel: {p.stock_quantity})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-foreground/80 font-semibold mb-1">Type de Mouvement *</label>
              <select
                value={adjustData.change_type}
                onChange={(e) => setAdjustData({ ...adjustData, change_type: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-foreground focus:outline-none focus:border-primary"
              >
                <option value="entry" className="bg-card">+ Entrée de Stock (Livraison)</option>
                <option value="exit" className="bg-card">- Sortie de Stock (Vente/Perte)</option>
                <option value="adjustment" className="bg-card">= Ajustement direct (Inventaire)</option>
              </select>
            </div>

            <div>
              <label className="block text-foreground/80 font-semibold mb-1">Quantité *</label>
              <input
                type="number"
                min="1"
                required
                value={adjustData.quantity}
                onChange={(e) => setAdjustData({ ...adjustData, quantity: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-foreground focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-foreground/80 font-semibold mb-1">Motif / Référence</label>
            <input
              type="text"
              value={adjustData.reason}
              onChange={(e) => setAdjustData({ ...adjustData, reason: e.target.value })}
              placeholder="ex: Arrivage conteneur N°40, Ajustement inventaire annuel..."
              className="w-full px-3.5 py-2.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-foreground focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-border dark:border-white/5">
            <button
              type="button"
              onClick={() => setIsAdjustModalOpen(false)}
              className="px-4 py-2 bg-card dark:bg-white/5 hover:bg-foreground/10 dark:hover:bg-white/10 border border-border dark:border-white/10 rounded-xl font-semibold text-foreground/80"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-lg shadow-primary/20"
            >
              Valider le Mouvement
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
