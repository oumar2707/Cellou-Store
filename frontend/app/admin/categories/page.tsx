"use client";

import React, { useState, useEffect } from "react";
import { Plus, Tag, Trash2, CheckCircle2, AlertCircle } from "lucide-react";
import { useAuth } from "../../../components/AuthContext";

export default function AdminCategories() {
  const { token } = useAuth();
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCategories = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/v1/categories/");
      if (res.ok) {
        setCategories(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, [token]);

  const handleNameChange = (val: string) => {
    const generatedSlug = val
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setName(val);
    setSlug(generatedSlug);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const res = await fetch("http://localhost:8000/api/v1/categories/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name, slug, description })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Impossible de créer la catégorie.");
      }

      setSuccess("Catégorie créée avec succès.");
      setName("");
      setSlug("");
      setDescription("");
      loadCategories();
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Voulez-vous supprimer cette catégorie ?")) return;
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`http://localhost:8000/api/v1/categories/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        setSuccess("Catégorie supprimée.");
        loadCategories();
      } else {
        throw new Error("Une erreur s'est produite lors de la suppression.");
      }
    } catch (err: any) {
      setError(err.message || "Erreur de suppression.");
    }
  };

  return (
    <div className="space-y-8 text-white">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-display font-extrabold tracking-tight">Gestion des Catégories</h1>
        <p className="text-slate-400 text-xs mt-1">Gérez les rayons et catégories du catalogue.</p>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form to create */}
        <div className="bg-white/5 border border-white/5 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-sm flex items-center space-x-2 border-b border-white/5 pb-3">
            <Plus className="w-4 h-4 text-primary" />
            <span>Nouvelle Catégorie</span>
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs text-slate-200">
            <div>
              <label className="block text-slate-400 mb-1.5 font-bold uppercase">Nom *</label>
              <input
                type="text" required
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Ex: Ordinateurs"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1.5 font-bold uppercase">Slug</label>
              <input
                type="text" required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1.5 font-bold uppercase">Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description du rayon..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary resize-none text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-primary hover:bg-primary-hover text-white py-3 rounded-xl font-bold transition-all shadow-md shadow-primary/20"
            >
              Enregistrer
            </button>
          </form>
        </div>

        {/* List of categories */}
        <div className="lg:col-span-2">
          {loading ? (
            <div className="space-y-4">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="h-16 bg-white/5 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="text-center py-16 bg-white/5 rounded-2xl border border-white/5 p-6">
              <Tag className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500 text-xs">Aucune catégorie créée.</p>
            </div>
          ) : (
            <div className="bg-white/5 border border-white/5 rounded-2xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-white/5 border-b border-white/10 text-slate-400">
                    <th className="p-4 font-bold uppercase tracking-wider">Catégorie</th>
                    <th className="p-4 font-bold uppercase tracking-wider">Description</th>
                    <th className="p-4 font-bold uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-white/5">
                      <td className="p-4 font-semibold text-slate-200">
                        <div className="flex items-center space-x-2">
                          <Tag className="w-3.5 h-3.5 text-primary" />
                          <span>{cat.name}</span>
                        </div>
                      </td>
                      <td className="p-4 text-slate-400 max-w-xs truncate">{cat.description || "—"}</td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleDelete(cat.id)}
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
        </div>
      </div>
    </div>
  );
}
