"use client";

import { API_BASE_URL } from "../../../utils/config";
import React, { useState, useEffect } from "react";
import { Plus, Award, Edit, Trash2, CheckCircle2, XCircle } from "lucide-react";
import { useAuth } from "../../../components/AuthContext";
import AdminDataTable, { ColumnDef } from "../../../components/admin/AdminDataTable";
import AdminModal from "../../../components/admin/AdminModal";
import AdminToast, { ToastMessage } from "../../../components/admin/AdminToast";

interface BrandItem {
  id: number;
  name: string;
  slug: string;
  logo_url?: string;
  description?: string;
  is_active: boolean;
  created_at?: string;
}

export default function AdminBrandsPage() {
  const { token } = useAuth();
  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<BrandItem | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    logo_url: "",
    description: "",
    is_active: true,
  });

  const addToast = (type: "success" | "error" | "info", title: string, message?: string) => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), type, title, message }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const fetchBrands = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/brands/`);
      if (res.ok) {
        const data = await res.json();
        setBrands(data);
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Erreur réseau", "Impossible de charger la liste des marques.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleOpenModal = (brand?: BrandItem) => {
    if (brand) {
      setEditingBrand(brand);
      setFormData({
        name: brand.name,
        slug: brand.slug,
        logo_url: brand.logo_url || "",
        description: brand.description || "",
        is_active: brand.is_active,
      });
    } else {
      setEditingBrand(null);
      setFormData({
        name: "",
        slug: "",
        logo_url: "",
        description: "",
        is_active: true,
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    const url = editingBrand
      ? `${API_BASE_URL}/brands/${editingBrand.id}`
      : `${API_BASE_URL}/brands/`;
    const method = editingBrand ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        addToast(
          "success",
          editingBrand ? "Marque mise à jour" : "Marque créée",
          `La marque ${formData.name} a été enregistrée.`
        );
        setIsModalOpen(false);
        fetchBrands();
      } else {
        const errData = await res.json();
        addToast("error", "Erreur de sauvegarde", errData.detail || "Opération échouée.");
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Erreur réseau", "Impossible de contacter le serveur.");
    }
  };

  const handleDelete = async (brand: BrandItem) => {
    if (!token || !confirm(`Supprimer définitivement la marque '${brand.name}' ?`)) return;

    try {
      const res = await fetch(`${API_BASE_URL}/brands/${brand.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        addToast("success", "Marque supprimée", `La marque ${brand.name} a été retirée.`);
        fetchBrands();
      } else {
        addToast("error", "Erreur de suppression", "Impossible de supprimer la marque.");
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Erreur réseau", "Impossible d'exécuter la requête.");
    }
  };

  const columns: ColumnDef<BrandItem>[] = [
    {
      header: "Marque",
      accessorKey: "name",
      cell: (b) => (
        <div className="flex items-center space-x-3">
          {b.logo_url ? (
            <img src={b.logo_url} alt={b.name} className="w-8 h-8 rounded-lg object-contain bg-foreground/5 dark:bg-white/10 p-1" />
          ) : (
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
              {b.name.charAt(0)}
            </div>
          )}
          <div>
            <span className="font-bold text-foreground block">{b.name}</span>
            <span className="text-[11px] text-muted font-mono">{b.slug}</span>
          </div>
        </div>
      ),
    },
    {
      header: "Description",
      cell: (b) => <span className="text-muted line-clamp-1">{b.description || "-"}</span>,
    },
    {
      header: "Statut",
      cell: (b) => (
        <span
          className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
            b.is_active
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
              : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
          }`}
        >
          {b.is_active ? <CheckCircle2 className="w-3 h-3 mr-1" /> : <XCircle className="w-3 h-3 mr-1" />}
          <span>{b.is_active ? "Active" : "Inactive"}</span>
        </span>
      ),
    },
    {
      header: "Actions",
      cell: (b) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleOpenModal(b)}
            className="p-1.5 rounded-lg border border-border dark:border-white/10 hover:bg-foreground/10 dark:hover:bg-white/10 text-foreground/80 hover:text-foreground transition-colors"
          >
            <Edit className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => handleDelete(b)}
            className="p-1.5 rounded-lg border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 text-foreground">
      <AdminToast toasts={toasts} onDismiss={removeToast} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold flex items-center space-x-2.5">
            <Award className="w-6 h-6 text-primary" />
            <span>Gestion des Marques</span>
          </h1>
          <p className="text-muted text-xs mt-1">
            Gérez les constructeurs et marques partenaires de la boutique (Apple, Samsung, HP, TP-Link...).
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center space-x-2 px-4 py-2.5 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl text-xs shadow-lg shadow-primary/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter une Marque</span>
        </button>
      </div>

      {/* Data Table */}
      <AdminDataTable
        data={brands}
        columns={columns}
        searchPlaceholder="Rechercher une marque..."
        searchField="name"
        loading={loading}
      />

      {/* Modal Form */}
      <AdminModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingBrand ? "Modifier la Marque" : "Nouvelle Marque"}
        subtitle="Renseignez les détails du constructeur"
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block text-foreground/80 font-semibold mb-1">Nom de la marque *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => {
                const name = e.target.value;
                const slug = name
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/(^-|-$)+/g, "");
                setFormData({ ...formData, name, slug: editingBrand ? formData.slug : slug });
              }}
              placeholder="ex: Apple, Samsung, Lenovo"
              className="w-full px-3.5 py-2.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-foreground focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-foreground/80 font-semibold mb-1">Slug URL *</label>
            <input
              type="text"
              required
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              placeholder="ex: apple"
              className="w-full px-3.5 py-2.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-foreground font-mono focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-foreground/80 font-semibold mb-1">URL du Logo</label>
            <input
              type="url"
              value={formData.logo_url}
              onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-foreground focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-foreground/80 font-semibold mb-1">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Courte présentation de la marque..."
              className="w-full px-3.5 py-2.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-foreground focus:outline-none focus:border-primary resize-none"
            />
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <input
              type="checkbox"
              id="is_active_brand"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="rounded bg-card dark:bg-white/5 border-border dark:border-white/10 text-primary focus:ring-0 w-4 h-4"
            />
            <label htmlFor="is_active_brand" className="text-foreground/80 font-semibold">
              Activer cette marque dans la boutique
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
