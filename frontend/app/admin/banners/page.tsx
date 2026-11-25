"use client";

import { API_BASE_URL } from "../../../utils/config";
import React, { useState, useEffect } from "react";
import { Image as ImageIcon, Plus, Edit, Trash2, CheckCircle2, XCircle, ExternalLink } from "lucide-react";
import { useAuth } from "../../../components/AuthContext";
import AdminDataTable, { ColumnDef } from "../../../components/admin/AdminDataTable";
import AdminModal from "../../../components/admin/AdminModal";
import AdminToast, { ToastMessage } from "../../../components/admin/AdminToast";

interface Banner {
  id: number;
  title: string;
  image_url: string;
  target_url?: string;
  position: string;
  is_active: boolean;
}

export default function AdminBannersPage() {
  const { token } = useAuth();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [formData, setFormData] = useState({
    title: "",
    image_url: "",
    target_url: "",
    position: "hero",
    is_active: true
  });

  const addToast = (type: "success" | "error" | "info", title: string, message?: string) => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), type, title, message }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const fetchBanners = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/banners/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setBanners(await res.json());
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Erreur réseau", "Impossible de charger les bannières.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleOpenModal = (banner?: Banner) => {
    if (banner) {
      setEditingBanner(banner);
      setFormData({
        title: banner.title,
        image_url: banner.image_url,
        target_url: banner.target_url || "",
        position: banner.position || "hero",
        is_active: banner.is_active
      });
    } else {
      setEditingBanner(null);
      setFormData({
        title: "",
        image_url: "",
        target_url: "",
        position: "hero",
        is_active: true
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    const url = editingBanner
      ? `${API_BASE_URL}/banners/${editingBanner.id}`
      : `${API_BASE_URL}/banners/`;
    const method = editingBanner ? "PUT" : "POST";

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
          editingBanner ? "Bannière mise à jour" : "Bannière créée",
          `La bannière '${formData.title}' a été enregistrée.`
        );
        setIsModalOpen(false);
        fetchBanners();
      } else {
        const err = await res.json();
        addToast("error", "Erreur de sauvegarde", err.detail || "Opération échouée.");
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Erreur réseau", "Connexion au serveur impossible.");
    }
  };

  const handleDelete = async (banner: Banner) => {
    if (!token || !confirm(`Supprimer la bannière '${banner.title}' ?`)) return;

    try {
      const res = await fetch(`${API_BASE_URL}/banners/${banner.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        addToast("success", "Bannière supprimée", `La bannière '${banner.title}' a été retirée.`);
        fetchBanners();
      } else {
        addToast("error", "Erreur", "Impossible de supprimer la bannière.");
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Erreur réseau", "Impossible d'exécuter la requête.");
    }
  };

  const columns: ColumnDef<Banner>[] = [
    {
      header: "Visuel",
      cell: (b) => (
        <div className="w-16 h-10 rounded-lg bg-foreground/5 dark:bg-white/10 overflow-hidden border border-border dark:border-white/10 shrink-0">
          <img src={b.image_url} alt={b.title} className="w-full h-full object-cover" />
        </div>
      )
    },
    {
      header: "Titre",
      accessorKey: "title",
      cell: (b) => <span className="font-bold text-foreground block">{b.title}</span>
    },
    {
      header: "Lien Redirection",
      cell: (b) => (
        <span className="text-foreground/80 font-mono text-xs flex items-center space-x-1">
          <span className="truncate max-w-[150px]">{b.target_url || "/"}</span>
          {b.target_url && <ExternalLink className="w-3 h-3 text-primary shrink-0" />}
        </span>
      )
    },
    {
      header: "Emplacement",
      cell: (b) => <span className="font-bold text-foreground capitalize">{b.position}</span>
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
          <span>{b.is_active ? "Affiché" : "Masqué"}</span>
        </span>
      )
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
            <ImageIcon className="w-6 h-6 text-primary" />
            <span>Gestion des Bannières & Slides</span>
          </h1>
          <p className="text-muted text-xs mt-1">
            Gérez les visuels publicitaires et carrousels d&apos;accueil pour promouvoir les offres phares.
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center space-x-2 px-4 py-2.5 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl text-xs shadow-lg shadow-primary/20 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter une Bannière</span>
        </button>
      </div>

      {/* Data Table */}
      <AdminDataTable
        data={banners}
        columns={columns}
        searchPlaceholder="Rechercher une bannière..."
        searchField="title"
        loading={loading}
      />

      {/* Modal Form */}
      <AdminModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingBanner ? "Modifier la Bannière" : "Nouvelle Bannière"}
        subtitle="Renseignez le visuel et les liens d'action"
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block text-foreground/80 font-semibold mb-1">Titre Principal *</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="ex: Arrivage Réseau 5G Ultra Rapide"
              className="w-full px-3.5 py-2.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-foreground focus:outline-none focus:border-primary font-bold"
            />
          </div>

          <div>
            <label className="block text-foreground/80 font-semibold mb-1">URL de l&apos;image *</label>
            <input
              type="url"
              required
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-foreground focus:outline-none focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-foreground/80 font-semibold mb-1">Lien de Redirection</label>
              <input
                type="text"
                value={formData.target_url}
                onChange={(e) => setFormData({ ...formData, target_url: e.target.value })}
                placeholder="ex: /boutique"
                className="w-full px-3.5 py-2.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-foreground focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-foreground/80 font-semibold mb-1">Emplacement (Position)</label>
              <select
                value={formData.position}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-foreground focus:outline-none focus:border-primary"
              >
                <option value="hero" className="bg-card">Bannière d&apos;Accueil (Hero)</option>
                <option value="sidebar" className="bg-card">Barre Latérale (Sidebar)</option>
                <option value="footer_banner" className="bg-card">Bas de page (Footer)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <input
              type="checkbox"
              id="is_active_banner"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="rounded bg-card dark:bg-white/5 border-border dark:border-white/10 text-primary focus:ring-0 w-4 h-4"
            />
            <label htmlFor="is_active_banner" className="text-foreground/80 font-semibold">
              Activer et afficher cette bannière sur le site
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
