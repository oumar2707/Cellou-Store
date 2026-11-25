"use client";

import { API_BASE_URL } from "../../../utils/config";
import React, { useState, useEffect } from "react";
import { Ticket, Plus, Edit, Trash2, CheckCircle2, XCircle, Percent, DollarSign } from "lucide-react";
import { useAuth } from "../../../components/AuthContext";
import AdminDataTable, { ColumnDef } from "../../../components/admin/AdminDataTable";
import AdminModal from "../../../components/admin/AdminModal";
import AdminToast, { ToastMessage } from "../../../components/admin/AdminToast";

interface Coupon {
  id: number;
  code: string;
  discount_type: string;
  discount_value: number;
  min_order_amount?: number;
  max_uses?: number;
  current_uses: number;
  start_date?: string;
  end_date?: string;
  is_active: boolean;
}

export default function AdminCouponsPage() {
  const { token } = useAuth();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [formData, setFormData] = useState({
    code: "",
    discount_type: "percent",
    discount_value: 10,
    min_order_amount: 0,
    max_uses: 100,
    is_active: true
  });

  const addToast = (type: "success" | "error" | "info", title: string, message?: string) => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), type, title, message }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const fetchCoupons = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/coupons/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setCoupons(await res.json());
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Erreur réseau", "Impossible de charger les coupons promo.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, [token]);

  const handleOpenModal = (coupon?: Coupon) => {
    if (coupon) {
      setEditingCoupon(coupon);
      setFormData({
        code: coupon.code,
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value,
        min_order_amount: coupon.min_order_amount || 0,
        max_uses: coupon.max_uses || 100,
        is_active: coupon.is_active
      });
    } else {
      setEditingCoupon(null);
      setFormData({
        code: "",
        discount_type: "percent",
        discount_value: 10,
        min_order_amount: 0,
        max_uses: 100,
        is_active: true
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    const url = editingCoupon
      ? `${API_BASE_URL}/coupons/${editingCoupon.id}`
      : `${API_BASE_URL}/coupons/`;
    const method = editingCoupon ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        addToast(
          "success",
          editingCoupon ? "Coupon mis à jour" : "Coupon créé",
          `Le code promo ${formData.code.toUpperCase()} a été enregistré.`
        );
        setIsModalOpen(false);
        fetchCoupons();
      } else {
        const err = await res.json();
        addToast("error", "Erreur de sauvegarde", err.detail || "Opération échouée.");
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Erreur réseau", "Connexion au serveur impossible.");
    }
  };

  const handleDelete = async (coupon: Coupon) => {
    if (!token || !confirm(`Supprimer le code promo '${coupon.code}' ?`)) return;

    try {
      const res = await fetch(`${API_BASE_URL}/coupons/${coupon.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        addToast("success", "Coupon supprimé", `Le code ${coupon.code} a été retiré.`);
        fetchCoupons();
      } else {
        addToast("error", "Erreur", "Impossible de supprimer le coupon.");
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Erreur réseau", "Impossible d'exécuter la requête.");
    }
  };

  const columns: ColumnDef<Coupon>[] = [
    {
      header: "Code Promo",
      accessorKey: "code",
      cell: (c) => (
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-xs">
            <Ticket className="w-4 h-4" />
          </div>
          <span className="font-extrabold font-mono text-foreground tracking-wider">{c.code}</span>
        </div>
      )
    },
    {
      header: "Réduction",
      cell: (c) => (
        <span className="font-extrabold text-emerald-400">
          {c.discount_type === "percent" || c.discount_type === "percentage"
            ? `${c.discount_value}% de remise`
            : `${Number(c.discount_value).toLocaleString("fr-FR")} GNF`}
        </span>
      )
    },
    {
      header: "Utilisations",
      cell: (c) => (
        <span className="text-foreground/80">
          {c.current_uses} / {c.max_uses || "∞"}
        </span>
      )
    },
    {
      header: "Minimum d'achat",
      cell: (c) => (
        <span className="text-muted">
          {c.min_order_amount ? `${Number(c.min_order_amount).toLocaleString("fr-FR")} GNF` : "Aucun"}
        </span>
      )
    },
    {
      header: "Statut",
      cell: (c) => (
        <span
          className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
            c.is_active
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
              : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
          }`}
        >
          {c.is_active ? <CheckCircle2 className="w-3 h-3 mr-1" /> : <XCircle className="w-3 h-3 mr-1" />}
          <span>{c.is_active ? "Actif" : "Inactif"}</span>
        </span>
      )
    },
    {
      header: "Actions",
      cell: (c) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleOpenModal(c)}
            className="p-1.5 rounded-lg border border-border dark:border-white/10 hover:bg-foreground/10 dark:hover:bg-white/10 text-foreground/80 hover:text-foreground transition-colors"
          >
            <Edit className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => handleDelete(c)}
            className="p-1.5 rounded-lg border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 text-foreground">
      <AdminToast toasts={toasts} onDismiss={removeToast} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold flex items-center space-x-2.5">
            <Ticket className="w-6 h-6 text-primary" />
            <span>Gestion des Coupons & Promos</span>
          </h1>
          <p className="text-muted text-xs mt-1">
            Créez des remises promotionnelles en pourcentage ou montant fixe pour booster vos ventes.
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center space-x-2 px-4 py-2.5 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl text-xs shadow-lg shadow-primary/20 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Créer un Code Promo</span>
        </button>
      </div>

      {/* Data Table */}
      <AdminDataTable
        data={coupons}
        columns={columns}
        searchPlaceholder="Rechercher un code promo..."
        searchField="code"
        loading={loading}
      />

      {/* Modal */}
      <AdminModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCoupon ? "Modifier le Code Promo" : "Nouveau Code Promo"}
        subtitle="Définissez les règles de la remise commerciale"
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block text-foreground/80 font-semibold mb-1">Code Promo *</label>
            <input
              type="text"
              required
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              placeholder="ex: PROMO2026, BIENVENUE10"
              className="w-full px-3.5 py-2.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-foreground uppercase font-mono font-bold focus:outline-none focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-foreground/80 font-semibold mb-1">Type de Remise *</label>
              <select
                value={formData.discount_type}
                onChange={(e) => setFormData({ ...formData, discount_type: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-foreground focus:outline-none focus:border-primary"
              >
                <option value="percentage" className="bg-card">Pourcentage (%)</option>
                <option value="fixed" className="bg-card">Montant Fixe (GNF)</option>
              </select>
            </div>

            <div>
              <label className="block text-foreground/80 font-semibold mb-1">Valeur de la Réduction *</label>
              <input
                type="number"
                min="1"
                required
                value={formData.discount_value}
                onChange={(e) => setFormData({ ...formData, discount_value: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-foreground focus:outline-none focus:border-primary font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-foreground/80 font-semibold mb-1">Achat Minimum (GNF)</label>
              <input
                type="number"
                min="0"
                value={formData.min_order_amount}
                onChange={(e) => setFormData({ ...formData, min_order_amount: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-foreground focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-foreground/80 font-semibold mb-1">Utilisations Max</label>
              <input
                type="number"
                min="1"
                value={formData.max_uses}
                onChange={(e) => setFormData({ ...formData, max_uses: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-foreground focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <input
              type="checkbox"
              id="is_active_coupon"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="rounded bg-card dark:bg-white/5 border-border dark:border-white/10 text-primary focus:ring-0 w-4 h-4"
            />
            <label htmlFor="is_active_coupon" className="text-foreground/80 font-semibold">
              Activer ce code promo immédiatement
            </label>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-border dark:border-white/5">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 bg-card dark:bg-white/5 hover:bg-foreground/10 dark:hover:bg-white/10 border border-border dark:border-white/10 rounded-xl font-semibold text-foreground/80"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-lg shadow-primary/20"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
