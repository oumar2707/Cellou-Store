"use client";

import { API_BASE_URL } from "../../../utils/config";
import React, { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, CheckCircle2, AlertCircle, FileText, X } from "lucide-react";
import { useAuth } from "../../../components/AuthContext";

export default function AdminBlog() {
  const { token } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fenêtre d'édition
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<any | null>(null);

  // Formulaire
  const [form, setForm] = useState({
    title: "",
    slug: "",
    summary: "",
    content: "",
    image_url: "",
    is_published: true
  });

  const loadPosts = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/blog/posts/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setPosts(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, [token]);

  const openCreateModal = () => {
    setEditingPost(null);
    setForm({
      title: "",
      slug: "",
      summary: "",
      content: "",
      image_url: "",
      is_published: true
    });
    setModalOpen(true);
  };

  const openEditModal = (post: any) => {
    setEditingPost(post);
    setForm({
      title: post.title,
      slug: post.slug,
      summary: post.summary || "",
      content: post.content || "",
      image_url: post.image_url || "",
      is_published: post.is_published
    });
    setModalOpen(true);
  };

  const handleTitleChange = (val: string) => {
    const generatedSlug = val
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setForm(f => ({ ...f, title: val, slug: generatedSlug }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const url = editingPost
        ? `${API_BASE_URL}/blog/posts/${editingPost.id}`
        : `${API_BASE_URL}/blog/posts/`;
      const method = editingPost ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Erreur lors de l'enregistrement de l'article.");
      }

      setSuccess("Article enregistré avec succès !");
      setModalOpen(false);
      loadPosts();
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Voulez-vous supprimer cet article ?")) return;
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`${API_BASE_URL}/blog/posts/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setSuccess("Article supprimé.");
        loadPosts();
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
          <h1 className="text-2xl font-display font-extrabold tracking-tight">Gestion du Blog</h1>
          <p className="text-muted text-xs mt-1">Gérez les articles de conseils et actualités technologiques.</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center space-x-2 bg-primary hover:bg-primary-hover px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-primary/20"
        >
          <Plus className="w-4 h-4" />
          <span>Créer un article</span>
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
      ) : posts.length === 0 ? (
        <div className="text-center py-16 bg-card dark:bg-white/5 rounded-2xl border border-border dark:border-white/5 p-6">
          <FileText className="w-10 h-10 text-muted mx-auto mb-3" />
          <p className="text-muted text-xs">Aucun article de blog publié.</p>
        </div>
      ) : (
        <div className="bg-card dark:bg-white/5 border border-border dark:border-white/5 rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-card dark:bg-white/5 border-b border-border dark:border-white/10 text-muted">
                <th className="p-4 font-bold uppercase tracking-wider">Titre</th>
                <th className="p-4 font-bold uppercase tracking-wider">Auteur</th>
                <th className="p-4 font-bold uppercase tracking-wider">Statut</th>
                <th className="p-4 font-bold uppercase tracking-wider">Date de publication</th>
                <th className="p-4 font-bold uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border dark:divide-white/5">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-foreground/5 dark:hover:bg-white/5">
                  <td className="p-4 font-semibold text-foreground/90">
                    <div className="flex items-center space-x-3">
                      <FileText className="w-4 h-4 text-primary shrink-0" />
                      <span>{post.title}</span>
                    </div>
                  </td>
                  <td className="p-4 text-foreground/80">{post.author?.full_name || "Admin"}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      post.is_published ? "bg-emerald-500/10 text-emerald-500" : "bg-slate-500/20 text-muted"
                    }`}>
                      {post.is_published ? "Publié" : "Brouillon"}
                    </span>
                  </td>
                  <td className="p-4 text-muted">{new Date(post.published_at).toLocaleDateString()}</td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      onClick={() => openEditModal(post)}
                      className="p-1.5 rounded-lg bg-card dark:bg-white/5 hover:bg-foreground/10 dark:hover:bg-white/10 text-foreground/80 hover:text-foreground transition-all"
                      aria-label="Modifier"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(post.id)}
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

      {/* CRUD Blog Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setModalOpen(false)}></div>
          <div className="bg-card border border-border dark:border-white/10 w-full max-w-3xl rounded-3xl p-6 relative z-10 shadow-2xl max-h-[95vh] overflow-y-auto">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 text-muted hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-bold mb-6 font-display">
              {editingPost ? "Modifier l'article" : "Créer un nouvel article de blog"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs text-foreground/90">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-muted mb-1.5 font-bold uppercase">Titre de l&apos;article *</label>
                  <input
                    type="text" required
                    value={form.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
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
                <div className="sm:col-span-2">
                  <label className="block text-muted mb-1.5 font-bold uppercase">Lien de l&apos;image de couverture (URL)</label>
                  <input
                    type="text"
                    value={form.image_url}
                    placeholder="https://... (URL de l'image)"
                    onChange={(e) => setForm(f => ({ ...f, image_url: e.target.value }))}
                    className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
                  />
                </div>
              </div>

              <div>
                <label className="block text-muted mb-1.5 font-bold uppercase">Résumé de l&apos;article *</label>
                <input
                  type="text" required
                  value={form.summary}
                  placeholder="Accroche courte affichée sur la grille du blog..."
                  onChange={(e) => setForm(f => ({ ...f, summary: e.target.value }))}
                  className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
                />
              </div>

              <div>
                <label className="block text-muted mb-1.5 font-bold uppercase">Contenu complet (HTML ou Texte) *</label>
                <textarea
                  required rows={8}
                  value={form.content}
                  placeholder="Écrivez le corps de votre article de blog..."
                  onChange={(e) => setForm(f => ({ ...f, content: e.target.value }))}
                  className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary resize-none text-foreground"
                />
              </div>

              <div className="flex items-center space-x-6 pt-2">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) => setForm(f => ({ ...f, is_published: e.target.checked }))}
                    className="rounded border-border dark:border-white/10 text-primary"
                  />
                  <span className="text-foreground/80 font-bold uppercase">Publier immédiatement</span>
                </label>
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
