"use client";

import { API_BASE_URL } from "../../../utils/config";
import React, { useState, useEffect } from "react";
import { UserCheck, ShieldAlert, Lock, Unlock, Mail, Phone, MapPin } from "lucide-react";
import { useAuth } from "../../../components/AuthContext";
import AdminDataTable, { ColumnDef } from "../../../components/admin/AdminDataTable";
import AdminModal from "../../../components/admin/AdminModal";
import AdminToast, { ToastMessage } from "../../../components/admin/AdminToast";

interface Customer {
  id: number;
  full_name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  is_blocked: boolean;
  block_reason?: string;
  created_at: string;
  orders_count: number;
  total_spent: number;
}

export default function AdminCustomersPage() {
  const { token } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [blockReason, setBlockReason] = useState("");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: "success" | "error" | "info", title: string, message?: string) => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), type, title, message }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const fetchCustomers = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/customers/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCustomers(data);
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Erreur réseau", "Impossible de charger les clients.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [token]);

  const handleToggleBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedCustomer) return;

    const newBlockedState = !selectedCustomer.is_blocked;

    try {
      const res = await fetch(`${API_BASE_URL}/customers/${selectedCustomer.id}/block`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          is_blocked: newBlockedState,
          block_reason: newBlockedState ? blockReason : null
        })
      });

      if (res.ok) {
        addToast(
          "success",
          newBlockedState ? "Client bloqué" : "Client débloqué",
          `Le compte de ${selectedCustomer.full_name} a été mis à jour.`
        );
        setIsBlockModalOpen(false);
        setBlockReason("");
        fetchCustomers();
      } else {
        addToast("error", "Erreur", "Impossible de modifier l'état du client.");
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Erreur réseau", "Connexion au serveur impossible.");
    }
  };

  const columns: ColumnDef<Customer>[] = [
    {
      header: "Client",
      accessorKey: "full_name",
      cell: (c) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-xs">
            {c.full_name.charAt(0)}
          </div>
          <div>
            <span className="font-bold text-foreground block">{c.full_name}</span>
            <span className="text-[11px] text-muted">{c.email}</span>
          </div>
        </div>
      )
    },
    {
      header: "Téléphone",
      cell: (c) => <span className="text-foreground/80 font-mono">{c.phone || "-"}</span>
    },
    {
      header: "Commandes",
      cell: (c) => (
        <div>
          <span className="font-bold text-foreground block">{c.orders_count} commande(s)</span>
          <span className="text-[11px] text-emerald-400 font-extrabold">
            {Number(c.total_spent).toLocaleString("fr-FR")} GNF
          </span>
        </div>
      )
    },
    {
      header: "Statut Compte",
      cell: (c) => (
        <span
          className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
            c.is_blocked
              ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
              : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
          }`}
        >
          {c.is_blocked ? <Lock className="w-3 h-3 mr-1" /> : <Unlock className="w-3 h-3 mr-1" />}
          <span>{c.is_blocked ? "Bloqué" : "Actif"}</span>
        </span>
      )
    },
    {
      header: "Actions",
      cell: (c) => (
        <button
          onClick={() => {
            setSelectedCustomer(c);
            setBlockReason(c.block_reason || "");
            setIsBlockModalOpen(true);
          }}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
            c.is_blocked
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300 hover:bg-emerald-500/20"
              : "bg-rose-500/10 border-rose-500/20 text-rose-300 hover:bg-rose-500/20"
          }`}
        >
          {c.is_blocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
          <span>{c.is_blocked ? "Débloquer" : "Bloquer"}</span>
        </button>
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
            <UserCheck className="w-6 h-6 text-primary" />
            <span>Gestion des Clients</span>
          </h1>
          <p className="text-muted text-xs mt-1">
            Répertoire client, historique d'achats et contrôle des accès.
          </p>
        </div>
      </div>

      {/* Table */}
      <AdminDataTable
        data={customers}
        columns={columns}
        searchPlaceholder="Rechercher par nom ou email..."
        searchField="full_name"
        loading={loading}
      />

      {/* Block / Unblock Modal */}
      {selectedCustomer && (
        <AdminModal
          isOpen={isBlockModalOpen}
          onClose={() => setIsBlockModalOpen(false)}
          title={selectedCustomer.is_blocked ? `Débloquer le client` : `Bloquer le client`}
          subtitle={`Client : ${selectedCustomer.full_name} (${selectedCustomer.email})`}
        >
          <form onSubmit={handleToggleBlock} className="space-y-4 text-xs">
            {!selectedCustomer.is_blocked ? (
              <div>
                <label className="block text-foreground/80 font-semibold mb-1">
                  Motif du blocage (Obligatoire pour la sécurité) *
                </label>
                <textarea
                  required
                  rows={3}
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  placeholder="ex: Non respect des CGV, commandes intempestives non honorées..."
                  className="w-full px-3.5 py-2.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 rounded-xl text-foreground focus:outline-none focus:border-rose-500 resize-none"
                />
              </div>
            ) : (
              <p className="text-foreground/80">
                Êtes-vous sûr de vouloir débloquer l'accès de ce client ? Motif de blocage précédent :{" "}
                <span className="text-rose-400 italic">"{selectedCustomer.block_reason || "Non spécifié"}"</span>
              </p>
            )}

            <div className="flex justify-end space-x-3 pt-4 border-t border-border dark:border-white/5">
              <button
                type="button"
                onClick={() => setIsBlockModalOpen(false)}
                className="px-4 py-2 bg-card dark:bg-white/5 hover:bg-foreground/10 dark:hover:bg-white/10 border border-border dark:border-white/10 rounded-xl font-semibold text-foreground/80"
              >
                Annuler
              </button>
              <button
                type="submit"
                className={`px-5 py-2 font-bold rounded-xl shadow-lg transition-all ${
                  selectedCustomer.is_blocked
                    ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/20"
                    : "bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/20"
                }`}
              >
                {selectedCustomer.is_blocked ? "Confirmer le Déblocage" : "Confirmer le Blocage"}
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
