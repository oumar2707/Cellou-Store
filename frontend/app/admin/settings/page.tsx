"use client";

import { API_BASE_URL } from "../../../utils/config";
import React, { useState, useEffect } from "react";
import { Settings, AlertCircle, Save } from "lucide-react";
import { useAuth } from "../../../components/AuthContext";
import { useToast } from "../../../components/ToastContext";

export default function AdminSettings() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const toast = useToast();

  const [form, setForm] = useState({
    store_address: "",
    store_phone: "",
    store_phone_secondary: "",
    store_whatsapp: "",
    store_telegram: "",
    store_email: "",
    store_hours: ""
  });

  useEffect(() => {
    async function loadSettings() {
      if (!token) return;
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE_URL}/settings/`);
        if (res.ok) {
          const data = await res.json();
          setForm({
            store_address: data.store_address || "",
            store_phone: data.store_phone || "",
            store_phone_secondary: data.store_phone_secondary || "",
            store_whatsapp: data.store_whatsapp || "",
            store_telegram: data.store_telegram || "",
            store_email: data.store_email || "",
            store_hours: data.store_hours || ""
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch(`${API_BASE_URL}/settings/`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });

      if (!res.ok) {
        throw new Error("Erreur lors de la mise à jour des paramètres.");
      }

      toast.success("Paramètres du site mis à jour avec succès !");
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue.");
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 text-foreground">
        <h1 className="text-2xl font-bold font-display">Paramètres</h1>
        <div className="h-64 bg-card dark:bg-white/5 border border-border dark:border-white/5 rounded-2xl animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-foreground max-w-2xl">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-display font-extrabold tracking-tight">Paramètres du Site</h1>
        <p className="text-muted text-xs mt-1">Mettez à jour les coordonnées affichées sur le site.</p>
      </div>

      {error && (
        <div className="flex items-center space-x-2 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Settings Form */}
      <form onSubmit={handleSubmit} className="bg-card dark:bg-white/5 border border-border dark:border-white/5 rounded-2xl p-6 md:p-8 space-y-5 text-xs text-foreground/90">
        <h3 className="font-bold text-sm flex items-center space-x-2 border-b border-border dark:border-white/5 pb-3">
          <Settings className="w-4 h-4 text-primary" />
          <span>Informations Générales</span>
        </h3>

        <div>
          <label className="block text-muted mb-1.5 font-bold uppercase">Adresse Physique</label>
          <input
            type="text"
            value={form.store_address}
            onChange={(e) => setForm(f => ({ ...f, store_address: e.target.value }))}
            className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-muted mb-1.5 font-bold uppercase">Téléphone</label>
            <input
              type="text"
              value={form.store_phone}
              onChange={(e) => setForm(f => ({ ...f, store_phone: e.target.value }))}
              className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
            />
          </div>
          <div>
            <label className="block text-muted mb-1.5 font-bold uppercase">Second téléphone</label>
            <input
              type="text"
              value={form.store_phone_secondary}
              onChange={(e) => setForm(f => ({ ...f, store_phone_secondary: e.target.value }))}
              className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
            />
          </div>
          <div>
            <label className="block text-muted mb-1.5 font-bold uppercase">WhatsApp (numéro international)</label>
            <input
              type="text"
              value={form.store_whatsapp}
              onChange={(e) => setForm(f => ({ ...f, store_whatsapp: e.target.value }))}
              className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
            />
          </div>
          <div>
            <label className="block text-muted mb-1.5 font-bold uppercase">Telegram (numéro international)</label>
            <input
              type="text"
              value={form.store_telegram}
              onChange={(e) => setForm(f => ({ ...f, store_telegram: e.target.value }))}
              placeholder="+224629195203"
              className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
            />
          </div>
        </div>

        <div>
          <label className="block text-muted mb-1.5 font-bold uppercase">Adresse Email</label>
          <input
            type="email"
            value={form.store_email}
            onChange={(e) => setForm(f => ({ ...f, store_email: e.target.value }))}
            className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
          />
        </div>

        <div>
          <label className="block text-muted mb-1.5 font-bold uppercase">Horaires d&apos;Ouverture</label>
          <input
            type="text"
            value={form.store_hours}
            onChange={(e) => setForm(f => ({ ...f, store_hours: e.target.value }))}
            className="w-full bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
          />
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            className="flex items-center space-x-2 bg-primary hover:bg-primary-hover text-white px-6 py-3.5 rounded-xl font-bold transition-all shadow-md shadow-primary/20"
          >
            <Save className="w-4 h-4" />
            <span>Enregistrer les paramètres</span>
          </button>
        </div>
      </form>
    </div>
  );
}
