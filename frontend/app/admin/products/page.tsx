"use client";

import { API_BASE_URL } from "../../../utils/config";
import React, { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, CheckCircle2, AlertCircle, ShoppingBag, X, Upload, Image as ImageIcon, Loader2 } from "lucide-react";
import { useAuth } from "../../../components/AuthContext";
import { getCategories } from "../../../utils/api";

export default function AdminProducts() {
  const { token } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fenêtre d'édition
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);

  // Formulaire
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    short_description: "",
    price: 0,
    currency: "GNF",
    stock: 5,
    brand: "",
    model_number: "",
    category_id: "" as string | number,
    image_url: "",
    is_featured: false,
    is_active: true
  });

  const loadData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const pRes = await fetch(`${API_BASE_URL}/products/admin/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (pRes.ok) setProducts(await pRes.json());
      const cats = await getCategories();
      setCategories(cats);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm({
      name: "",
      slug: "",
      description: "",
      short_description: "",
      price: 0,
      currency: "GNF",
      stock: 5,
      brand: "",
      model_number: "",
      category_id: categories[0]?.id || "",
      image_url: "",
      is_featured: false,
      is_active: true
    });
    setModalOpen(true);
  };

  const openEditModal = (prod: any) => {
    setEditingProduct(prod);
    const qty = prod.stock_quantity ?? prod.stock ?? 0;
    const img = prod.images && prod.images.length > 0 ? prod.images[0].url : "";
    setForm({
      name: prod.name || "",
      slug: prod.slug || "",
      description: prod.description || "",
      short_description: prod.short_description || "",
      price: prod.price || 0,
      currency: prod.currency || "GNF",
      stock: qty,
      brand: prod.brand || "",
      model_number: prod.model_number || "",
      category_id: prod.category_id || "",
      image_url: img,
      is_featured: !!prod.is_featured,
      is_active: prod.is_active !== undefined ? prod.is_active : true
    });
    setModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImg(true);
    setError("");
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${API_BASE_URL}/upload/image`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });

      if (res.ok) {
        const data = await res.json();
        setForm(f => ({ ...f, image_url: data.url }));
        setSuccess("Image téléversée avec succès !");
      } else {
        const err = await res.json();
        throw new Error(err.detail || "Erreur de téléversement");
      }
    } catch (err: any) {
      setError(err.message || "Impossible de téléverser l'image.");
    } finally {
      setUploadingImg(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Voulez-vous vraiment supprimer ce produit ?")) return;
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setProducts(prev => prev.filter(p => p.id !== id));
        setSuccess("Produit supprimé avec succès.");
      } else {
        throw new Error("Erreur lors de la suppression.");
      }
    } catch (err: any) {
      setError(err.message || "Erreur de suppression.");
    }
  };

  const handleNameChange = (val: string) => {
    // Auto-generate slug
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

    const payload: any = {
      ...form,
      price: Number(form.price),
      stock_quantity: Number(form.stock),
      stock: Number(form.stock),
      category_id: Number(form.category_id),
      images: form.image_url ? [{ url: form.image_url, alt_text: form.name, position: 0 }] : []
    };

    try {
      const url = editingProduct
        ? `${API_BASE_URL}/products/${editingProduct.id}`
        : `${API_BASE_URL}/products/`;
      const method = editingProduct ? "PUT" : "POST";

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
        throw new Error(err.detail || "Erreur lors de l'enregistrement.");
      }

      setSuccess("Produit enregistré avec succès !");
      setModalOpen(false);
      loadData();
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue.");
    }
  };

  return (
    <div className="space-y-8 text-foreground">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-extrabold tracking-tight">Gestion des Produits</h1>
          <p className="text-muted text-xs mt-1">Ajoutez, modifiez ou retirez des produits du catalogue.</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center space-x-2 bg-primary hover:bg-primary-hover px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-primary/20"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter un produit</span>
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

      {/* Tableau des produits */}
      {loading ? (
        <div className="space-y-4">
          {Array(4).fill(0).map((_, i) => (
            <div key={i} className="h-16 bg-card dark:bg-white/5 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 bg-card dark:bg-white/5 rounded-2xl border border-border dark:border-white/5 p-6">
          <ShoppingBag className="w-10 h-10 text-muted mx-auto mb-3" />
          <p className="text-muted text-xs">Aucun produit dans le catalogue.</p>
        </div>
      ) : (
        <div className="bg-card dark:bg-white/5 border border-border dark:border-white/5 rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-card dark:bg-white/5 border-b border-border dark:border-white/10 text-muted">
                <th className="p-4 font-bold uppercase tracking-wider">Produit</th>
                <th className="p-4 font-bold uppercase tracking-wider">Marque</th>
                <th className="p-4 font-bold uppercase tracking-wider">Catégorie</th>
                <th className="p-4 font-bold uppercase tracking-wider">Prix</th>
                <th className="p-4 font-bold uppercase tracking-wider">Stock</th>
                <th className="p-4 font-bold uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border dark:divide-white/5">
              {products.map((prod) => {
                const stockQty = prod.stock_quantity ?? prod.stock ?? 0;
                const catName = prod.category?.name || categories.find(c => String(c.id) === String(prod.category_id))?.name || "N/A";
                const imgUrl = prod.images && prod.images.length > 0 ? prod.images[0].url : "";

                return (
                  <tr key={prod.id} className="hover:bg-foreground/5 dark:hover:bg-white/5">
                    <td className="p-4">
                      <div className="flex items-center space-x-3">
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={prod.name}
                            className="w-9 h-9 rounded-lg object-cover border border-border dark:border-white/10 shrink-0 bg-card"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-lg bg-card dark:bg-white/5 border border-border dark:border-white/10 shrink-0 flex items-center justify-center">
                            <ShoppingBag className="w-4 h-4 text-muted" />
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-foreground/90">{prod.name}</p>
                          <p className="text-[10px] text-muted">{prod.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-foreground/80 font-semibold">{prod.brand || "—"}</td>
                    <td className="p-4 text-muted">{catName}</td>
                    <td className="p-4 text-foreground/90 font-bold">{prod.price.toLocaleString()} {prod.currency || "GNF"}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        stockQty > 0 ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
                      }`}>
                        {stockQty > 0 ? `En Stock (${stockQty})` : "Rupture"}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(prod)}
                        className="p-1.5 rounded-lg bg-card dark:bg-white/5 hover:bg-foreground/10 dark:hover:bg-white/10 text-foreground/80 hover:text-foreground transition-all"
                        aria-label="Modifier"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(prod.id)}
                        className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-all"
                        aria-label="Supprimer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* CRUD Dialog Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setModalOpen(false)}></div>
          <div className="bg-card border border-border dark:border-white/10 w-full max-w-2xl rounded-3xl p-6 relative z-10 shadow-2xl max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 text-muted hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-bold mb-6 font-display">
              {editingProduct ? "Modifier le produit" : "Ajouter un nouveau produit"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs text-foreground/90">
              {/* Image Upload Block */}
              <div className="p-4 bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-2xl space-y-3">
                <label className="block text-foreground/80 font-bold uppercase tracking-wider flex items-center space-x-2">
                  <ImageIcon className="w-4 h-4 text-primary" />
                  <span>Image du produit (Téléversement ou URL)</span>
                </label>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  {/* File Upload Button */}
                  <label className="flex items-center space-x-2 bg-primary/20 hover:bg-primary/30 border border-primary/40 px-4 py-2.5 rounded-xl cursor-pointer font-bold text-primary transition-all shrink-0">
                    {uploadingImg ? (
                      <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    ) : (
                      <Upload className="w-4 h-4 text-primary" />
                    )}
                    <span>{uploadingImg ? "Téléversement..." : "Téléverser depuis le PC"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                      disabled={uploadingImg}
                    />
                  </label>

                  <span className="text-muted font-semibold text-[10px]">OU</span>

                  {/* URL Text Input */}
                  <input
                    type="text"
                    placeholder="https://... (URL de l'image)"
                    value={form.image_url || ""}
                    onChange={(e) => setForm(f => ({ ...f, image_url: e.target.value }))}
                    className="flex-1 w-full bg-card border border-border dark:border-white/10 rounded-xl px-4 py-2.5 text-xs text-foreground/90 focus:outline-none focus:border-primary"
                  />
                </div>

                {/* Preview Thumbnail */}
                {form.image_url && (
                  <div className="flex items-center space-x-3 pt-1">
                    <img
                      src={form.image_url}
                      alt="Aperçu"
                      className="w-14 h-14 rounded-xl object-cover border border-border dark:border-white/20 shadow-md bg-card"
                    />
                    <div>
                      <span className="text-emerald-400 font-bold text-[11px] block">✓ Image prête</span>
                      <p className="text-[10px] text-muted truncate max-w-[300px]">{form.image_url}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-muted mb-1.5 font-bold uppercase">Nom du produit *</label>
                  <input
                    type="text" required
                    value={form.name || ""}
                    onChange={(e) => handleNameChange(e.target.value)}
                    className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-muted mb-1.5 font-bold uppercase">Slug (auto)</label>
                  <input
                    type="text" required
                    value={form.slug || ""}
                    onChange={(e) => setForm(f => ({ ...f, slug: e.target.value }))}
                    className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-muted mb-1.5 font-bold uppercase">Marque *</label>
                  <input
                    type="text" required
                    value={form.brand || ""}
                    placeholder="Ex: Apple, Samsung"
                    onChange={(e) => setForm(f => ({ ...f, brand: e.target.value }))}
                    className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-muted mb-1.5 font-bold uppercase">Numéro de modèle</label>
                  <input
                    type="text"
                    value={form.model_number || ""}
                    placeholder="Ex: Archer AX55, A3106"
                    onChange={(e) => setForm(f => ({ ...f, model_number: e.target.value }))}
                    className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-muted mb-1.5 font-bold uppercase">Prix (GNF) *</label>
                  <input
                    type="number" required min={0}
                    value={form.price || 0}
                    onChange={(e) => setForm(f => ({ ...f, price: Number(e.target.value) }))}
                    className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-muted mb-1.5 font-bold uppercase">Stock disponible *</label>
                  <input
                    type="number" required min={0}
                    value={form.stock || 0}
                    onChange={(e) => setForm(f => ({ ...f, stock: Number(e.target.value) }))}
                    className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-muted mb-1.5 font-bold uppercase">Catégorie *</label>
                  <select
                    value={form.category_id || ""}
                    onChange={(e) => setForm(f => ({ ...f, category_id: e.target.value }))}
                    className="w-full bg-card border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground/90"
                  >
                    <option value="" disabled>Sélectionner...</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center space-x-6 pt-6">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!form.is_featured}
                      onChange={(e) => setForm(f => ({ ...f, is_featured: e.target.checked }))}
                      className="rounded border-border dark:border-white/10 text-primary"
                    />
                    <span className="text-foreground/80 font-bold uppercase">Mettre en avant</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!form.is_active}
                      onChange={(e) => setForm(f => ({ ...f, is_active: e.target.checked }))}
                      className="rounded border-border dark:border-white/10 text-primary"
                    />
                    <span className="text-foreground/80 font-bold uppercase">Actif</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-muted mb-1.5 font-bold uppercase">Description courte *</label>
                <input
                  type="text" required
                  value={form.short_description || ""}
                  placeholder="Résumé rapide pour les listes..."
                  onChange={(e) => setForm(f => ({ ...f, short_description: e.target.value }))}
                  className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-muted mb-1.5 font-bold uppercase">Description détaillée *</label>
                <textarea
                  required rows={4}
                  value={form.description || ""}
                  placeholder="Caractéristiques du produit, détails techniques, spécificités..."
                  onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                  className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary resize-none"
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
