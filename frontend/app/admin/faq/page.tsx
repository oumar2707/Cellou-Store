"use client";

import { API_BASE_URL } from "../../../utils/config";
import React, { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, CheckCircle2, AlertCircle, HelpCircle, X } from "lucide-react";
import { useAuth } from "../../../components/AuthContext";

export default function AdminFAQ() {
  const { token } = useAuth();
  const [faqs, setFaqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fenêtre d'édition
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<any | null>(null);

  // Formulaire
  const [form, setForm] = useState({
    question: "",
    answer: "",
    order: 0
  });

  const loadFaqs = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/faq/`);
      if (res.ok) setFaqs(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFaqs();
  }, [token]);

  const openCreateModal = () => {
    setEditingFaq(null);
    setForm({
      question: "",
      answer: "",
      order: faqs.length + 1
    });
    setModalOpen(true);
  };

  const openEditModal = (faq: any) => {
    setEditingFaq(faq);
    setForm({
      question: faq.question,
      answer: faq.answer,
      order: faq.order || 0
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const payload = {
      ...form,
      order: Number(form.order)
    };

    try {
      const url = editingFaq
        ? `${API_BASE_URL}/faq/${editingFaq.id}`
        : `${API_BASE_URL}/faq/`;
      const method = editingFaq ? "PUT" : "POST";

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
        throw new Error(err.detail || "Erreur lors de l'enregistrement de la FAQ.");
      }

      setSuccess("FAQ enregistrée avec succès !");
      setModalOpen(false);
      loadFaqs();
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Voulez-vous supprimer cette question ?")) return;
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`${API_BASE_URL}/faq/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setSuccess("Question supprimée.");
        loadFaqs();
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
          <h1 className="text-2xl font-display font-extrabold tracking-tight">Gestion de la FAQ</h1>
          <p className="text-muted text-xs mt-1">Gérez les questions fréquemment posées et leurs réponses.</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center space-x-2 bg-primary hover:bg-primary-hover px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-primary/20"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter une question</span>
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
      ) : faqs.length === 0 ? (
        <div className="text-center py-16 bg-card dark:bg-white/5 rounded-2xl border border-border dark:border-white/5 p-6">
          <HelpCircle className="w-10 h-10 text-muted mx-auto mb-3" />
          <p className="text-muted text-xs">Aucune question dans la FAQ.</p>
        </div>
      ) : (
        <div className="bg-card dark:bg-white/5 border border-border dark:border-white/5 rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-card dark:bg-white/5 border-b border-border dark:border-white/10 text-muted">
                <th className="p-4 font-bold uppercase tracking-wider">Ordre</th>
                <th className="p-4 font-bold uppercase tracking-wider">Question</th>
                <th className="p-4 font-bold uppercase tracking-wider">Réponse</th>
                <th className="p-4 font-bold uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border dark:divide-white/5">
              {faqs.map((faq) => (
                <tr key={faq.id} className="hover:bg-foreground/5 dark:hover:bg-white/5">
                  <td className="p-4 text-muted font-bold">{faq.order}</td>
                  <td className="p-4 font-semibold text-foreground/90 max-w-xs truncate">{faq.question}</td>
                  <td className="p-4 text-muted max-w-md truncate">{faq.answer}</td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      onClick={() => openEditModal(faq)}
                      className="p-1.5 rounded-lg bg-card dark:bg-white/5 hover:bg-foreground/10 dark:hover:bg-white/10 text-foreground/80 hover:text-foreground transition-all"
                      aria-label="Modifier"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(faq.id)}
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

      {/* CRUD FAQ Modal */}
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
              {editingFaq ? "Modifier la FAQ" : "Ajouter une question FAQ"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs text-foreground/90">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-muted mb-1.5 font-bold uppercase">Question *</label>
                  <input
                    type="text" required
                    value={form.question}
                    onChange={(e) => setForm(f => ({ ...f, question: e.target.value }))}
                    className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-muted mb-1.5 font-bold uppercase">Ordre d&apos;affichage *</label>
                  <input
                    type="number" required min={0}
                    value={form.order}
                    onChange={(e) => setForm(f => ({ ...f, order: Number(e.target.value) }))}
                    className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
                  />
                </div>
              </div>

              <div>
                <label className="block text-muted mb-1.5 font-bold uppercase">Réponse *</label>
                <textarea
                  required rows={5}
                  value={form.answer}
                  placeholder="Écrivez la réponse détaillée qui s'affichera à l'utilisateur..."
                  onChange={(e) => setForm(f => ({ ...f, answer: e.target.value }))}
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
