"use client";

import { API_BASE_URL } from "../../../utils/config";
import React, { useState, useEffect } from "react";
import { Plus, Trash2, CheckCircle2, AlertCircle } from "lucide-react";
import { useAuth } from "../../../components/AuthContext";

export default function AdminUsers() {
  const { token, user } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Formulaire
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("editor");

  const loadUsers = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/users/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setUsers(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`${API_BASE_URL}/users/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          email,
          full_name: fullName,
          password,
          role,
          is_active: true
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Impossible de créer le compte.");
      }

      setSuccess("Utilisateur créé avec succès.");
      setEmail("");
      setFullName("");
      setPassword("");
      setRole("editor");
      loadUsers();
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Voulez-vous supprimer ce compte ?")) return;
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`${API_BASE_URL}/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setSuccess("Utilisateur supprimé.");
        loadUsers();
      } else {
        throw new Error("Erreur lors de la suppression.");
      }
    } catch (err: any) {
      setError(err.message || "Erreur de suppression.");
    }
  };

  if (user?.role !== "super_admin") {
    return (
      <div className="text-foreground text-center py-16 bg-card dark:bg-white/5 border border-border dark:border-white/5 rounded-2xl p-6">
        <AlertCircle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
        <p className="text-sm font-bold">Accès Refusé</p>
        <p className="text-muted text-xs mt-1">Seul le super administrateur peut gérer les comptes utilisateurs.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-foreground">
      <div>
        <h1 className="text-2xl font-display font-extrabold tracking-tight">Gestion des Utilisateurs</h1>
        <p className="text-muted text-xs mt-1">Gérez les comptes d&apos;administration et d&apos;édition.</p>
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
        {/* Form */}
        <div className="bg-card dark:bg-white/5 border border-border dark:border-white/5 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-sm flex items-center space-x-2 border-b border-border dark:border-white/5 pb-3">
            <Plus className="w-4 h-4 text-primary" />
            <span>Nouveau Compte</span>
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs text-foreground/90">
            <div>
              <label className="block text-muted mb-1.5 font-bold uppercase">Nom Complet *</label>
              <input
                type="text" required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ex: Amadou Diallo"
                className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
              />
            </div>
            <div>
              <label className="block text-muted mb-1.5 font-bold uppercase">Adresse Email *</label>
              <input
                type="email" required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ex : amadou@celloustore.com"
                className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
              />
            </div>
            <div>
              <label className="block text-muted mb-1.5 font-bold uppercase">Mot de Passe *</label>
              <input
                type="password" required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ex: AodDiallo2026!"
                className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
              />
            </div>
            <div>
              <label className="block text-muted mb-1.5 font-bold uppercase">Rôle *</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-card border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
              >
                <option value="editor">Éditeur (Blog + FAQ)</option>
                <option value="admin">Administrateur (Produits + Services)</option>
                <option value="super_admin">Super Administrateur</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full bg-primary hover:bg-primary-hover text-white py-3 rounded-xl font-bold transition-all shadow-md shadow-primary/20"
            >
              Créer le compte
            </button>
          </form>
        </div>

        {/* Liste des utilisateurs */}
        <div className="lg:col-span-2">
          {loading ? (
            <div className="space-y-4">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="h-16 bg-card dark:bg-white/5 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : (
            <div className="bg-card dark:bg-white/5 border border-border dark:border-white/5 rounded-2xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-card dark:bg-white/5 border-b border-border dark:border-white/10 text-muted">
                    <th className="p-4 font-bold uppercase tracking-wider">Utilisateur</th>
                    <th className="p-4 font-bold uppercase tracking-wider">Email</th>
                    <th className="p-4 font-bold uppercase tracking-wider">Rôle</th>
                    <th className="p-4 font-bold uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border dark:divide-white/5">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-foreground/5 dark:hover:bg-white/5">
                      <td className="p-4 font-semibold text-foreground/90">{u.full_name}</td>
                      <td className="p-4 text-muted">{u.email}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          u.role === "super_admin"
                            ? "bg-red-500/10 text-red-400"
                            : u.role === "admin"
                            ? "bg-indigo-500/10 text-indigo-400"
                            : "bg-emerald-500/10 text-emerald-400"
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {u.email !== user?.email && (
                          <button
                            onClick={() => handleDelete(u.id)}
                            className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-all"
                            aria-label="Supprimer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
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
