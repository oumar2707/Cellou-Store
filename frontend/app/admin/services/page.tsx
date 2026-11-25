"use client";

import { API_BASE_URL } from "../../../utils/config";
import React, { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, CheckCircle2, AlertCircle, Wrench, X } from "lucide-react";
import { useAuth } from "../../../components/AuthContext";

export default function AdminServices() {
  const { token } = useAuth();
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fenêtre d'édition
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<any | null>(null);

  // Formulaire
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    base_price: 0,
    currency: "GNF",
    duration: "",
    is_featured: false,
    is_active: true
  });

  const loadServices = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/services/`);
      if (res.ok) setServices(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, [token]);

  const openCreateModal = () => {
    setEditingService(null);
    setForm({
      name: "",
      slug: "",
      description: "",
      base_price: 0,
      currency: "GNF",
      duration: "1 à 2 jours",
      is_featured: false,
      is_active: true
    });
    setModalOpen(true);
  };

  const openEditModal = (serv: any) => {
    setEditingService(serv);
    setForm({
      name: serv.name,
      slug: serv.slug,
      description: serv.description || "",
      base_price: serv.price_from ?? serv.base_price ?? 0,
      currency: serv.currency || "GNF",
      duration: serv.duration_estimate || serv.duration || "",
      is_featured: serv.is_featured,
      is_active: serv.is_active
    });
    setModalOpen(true);
  };

  const handleNameChange = (val: string) => {
    const generatedSlug = val
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setForm(f => ({ ...f, name: val, slug: generatedSlug }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const payload = {
      ...form,
      base_price: Number(form.base_price),
      price_from: Number(form.base_price),
      duration_estimate: form.duration
    };

    try {
      const url = editingService
        ? `${API_BASE_URL}/services/${editingService.id}`
        : `${API_BASE_URL}/services/`;
      const method = editingService ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Erreur lors de l'enregistrement du service.");
      }

      setSuccess("Service enregistré avec succès !");
      setModalOpen(false);
      loadServices();
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Voulez-vous supprimer ce service ?")) return;
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`${API_BASE_URL}/services/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setSuccess("Service supprimé.");
        loadServices();
      } else {
        throw new Error("Erreur de suppression.");
      }
    } catch (err: any) {
      setError(err.message || "Erreur de suppression.");
    }
  };

  return (
    <div className="space-y-8 text-foreground">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-extrabold tracking-tight">Gestion des Services</h1>
          <p className="text-muted text-xs mt-1">Gérez le catalogue des services et prestations informatiques.</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center space-x-2 bg-primary hover:bg-primary-hover px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-primary/20"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter un service</span>
        </button>
      </div>

      {success && (
        <div className="flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-xl text-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center space-x-2 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {Array(3).fill(0).map((_, i) => (
            <div key={i} className="h-16 bg-card dark:bg-white/5 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="text-center py-16 bg-card dark:bg-white/5 rounded-2xl border border-border dark:border-white/5 p-6">
          <Wrench className="w-10 h-10 text-muted mx-auto mb-3" />
          <p className="text-muted text-xs">Aucun service créé.</p>
        </div>
      ) : (
        <div className="bg-card dark:bg-white/5 border border-border dark:border-white/5 rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-card dark:bg-white/5 border-b border-border dark:border-white/10 text-muted">
                <th className="p-4 font-bold uppercase tracking-wider">Service</th>
                <th className="p-4 font-bold uppercase tracking-wider">Tarif estimation</th>
                <th className="p-4 font-bold uppercase tracking-wider">Durée</th>
                <th className="p-4 font-bold uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border dark:divide-white/5">
              {services.map((serv) => (
                <tr key={serv.id} className="hover:bg-foreground/5 dark:hover:bg-white/5">
                  <td className="p-4 font-semibold text-foreground/90">
                    <div className="flex items-center space-x-3">
                      <Wrench className="w-4 h-4 text-primary shrink-0" />
                      <span>{serv.name}</span>
                    </div>
                  </td>
                  <td className="p-4 text-foreground/90 font-bold">
                    à partir de {(serv.price_from ?? serv.base_price ?? 0).toLocaleString()} {serv.currency ?? 'GNF'}
                  </td>
                  <td className="p-4 text-muted">{serv.duration_estimate || serv.duration || "Variable"}</td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      onClick={() => openEditModal(serv)}
                      className="p-1.5 rounded-lg bg-card dark:bg-white/5 hover:bg-foreground/10 dark:hover:bg-white/10 text-foreground/80 hover:text-foreground transition-all"
                      aria-label="Modifier"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(serv.id)}
                      className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-all"
                      aria-label="Supprimer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CRUD Service Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setModalOpen(false)}></div>
          <div className="bg-card border border-border dark:border-white/10 w-full max-w-2xl rounded-3xl p-6 relative z-10 shadow-2xl">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 text-muted hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-bold mb-6 font-display">
              {editingService ? "Modifier le service" : "Ajouter un nouveau service"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs text-foreground/90">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-muted mb-1.5 font-bold uppercase">Nom du service *</label>
                  <input
                    type="text" required
                    value={form.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-muted mb-1.5 font-bold uppercase">Slug (auto)</label>
                  <input
                    type="text" required
                    value={form.slug}
                    onChange={(e) => setForm(f => ({ ...f, slug: e.target.value }))}
                    className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-muted mb-1.5 font-bold uppercase">Prix de base (GNF) *</label>
                  <input
                    type="number" required min={0}
                    value={form.base_price}
                    onChange={(e) => setForm(f => ({ ...f, base_price: Number(e.target.value) }))}
                    className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-muted mb-1.5 font-bold uppercase">Estimation de durée (ex: 2 heures, 1-2 jours)</label>
                  <input
                    type="text" required
                    value={form.duration}
                    onChange={(e) => setForm(f => ({ ...f, duration: e.target.value }))}
                    className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
                  />
                </div>
                <div className="flex items-center space-x-6 pt-6 sm:col-span-2">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_featured}
                      onChange={(e) => setForm(f => ({ ...f, is_featured: e.target.checked }))}
                      className="rounded border-border dark:border-white/10 text-primary"
                    />
                    <span className="text-foreground/80 font-bold uppercase">Mettre en avant</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_active}
                      onChange={(e) => setForm(f => ({ ...f, is_active: e.target.checked }))}
                      className="rounded border-border dark:border-white/10 text-primary"
                    />
                    <span className="text-foreground/80 font-bold uppercase">Actif</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-muted mb-1.5 font-bold uppercase">Description détaillée du service *</label>
                <textarea
                  required rows={5}
                  value={form.description}
                  placeholder="Décrivez précisément les prestations fournies dans ce service..."
                  onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                  className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary resize-none text-foreground"
                />
              </div>

              <div className="pt-4 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="bg-card dark:bg-white/5 border border-border dark:border-white/10 hover:bg-foreground/10 dark:hover:bg-white/10 px-5 py-3 rounded-xl font-bold transition-all"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-xl font-bold transition-all shadow-md"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
