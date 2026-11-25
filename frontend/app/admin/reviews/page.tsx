"use client";

import { API_BASE_URL } from "../../../utils/config";
import React, { useState, useEffect } from "react";
import { Star, CheckCircle, EyeOff, Trash2, MessageSquare } from "lucide-react";
import { useAuth } from "../../../components/AuthContext";
import AdminDataTable, { ColumnDef } from "../../../components/admin/AdminDataTable";
import AdminToast, { ToastMessage } from "../../../components/admin/AdminToast";

interface Review {
  id: number;
  product_id: number;
  product_name: string;
  client_name: string;
  rating: number;
  comment: string;
  is_approved: boolean;
  admin_reply?: string;
  created_at: string;
}

export default function AdminReviewsPage() {
  const { token } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: "success" | "error" | "info", title: string, message?: string) => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), type, title, message }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const fetchReviews = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/reviews/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setReviews(await res.json());
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Erreur réseau", "Impossible de charger les avis.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [token]);

  const handleToggleApprove = async (review: Review) => {
    if (!token) return;
    const newStatus = !review.is_approved;

    try {
      const res = await fetch(`${API_BASE_URL}/reviews/${review.id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ is_approved: newStatus })
      });

      if (res.ok) {
        addToast(
          "success",
          newStatus ? "Avis approuvé" : "Avis masqué",
          `L'avis de ${review.client_name} est désormais ${newStatus ? "public" : "masqué"}.`
        );
        fetchReviews();
      } else {
        addToast("error", "Erreur", "Impossible de modifier la modération.");
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Erreur réseau", "Connexion au serveur impossible.");
    }
  };

  const handleDelete = async (review: Review) => {
    if (!token || !confirm(`Supprimer définitivement l'avis de '${review.client_name}' ?`)) return;

    try {
      const res = await fetch(`${API_BASE_URL}/reviews/${review.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        addToast("success", "Avis supprimé", "L'avis client a été supprimé.");
        fetchReviews();
      } else {
        addToast("error", "Erreur", "Impossible de supprimer l'avis.");
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Erreur réseau", "Connexion impossible.");
    }
  };

  const columns: ColumnDef<Review>[] = [
    {
      header: "Produit / Client",
      accessorKey: "client_name",
      cell: (r) => (
        <div>
          <span className="font-bold text-foreground block">{r.product_name}</span>
          <span className="text-[11px] text-muted">
            Par <strong className="text-foreground/90">{r.client_name}</strong>
          </span>
        </div>
      )
    },
    {
      header: "Note",
      cell: (r) => (
        <div className="flex items-center space-x-1">
          {Array(5)
            .fill(0)
            .map((_, i) => (
              <Star
                key={i}
                className={`w-3.5 h-3.5 ${
                  i < r.rating ? "text-amber-400 fill-amber-400" : "text-muted"
                }`}
              />
            ))}
          <span className="text-xs font-bold text-foreground/80 ml-1">({r.rating}/5)</span>
        </div>
      )
    },
    {
      header: "Commentaire",
      cell: (r) => <p className="text-foreground/80 line-clamp-2 italic text-xs">"{r.comment}"</p>
    },
    {
      header: "Statut Modération",
      cell: (r) => (
        <span
          className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
            r.is_approved
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
              : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
          }`}
        >
          {r.is_approved ? "Public" : "En attente"}
        </span>
      )
    },
    {
      header: "Actions Modération",
      cell: (r) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleToggleApprove(r)}
            className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
              r.is_approved
                ? "bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20"
                : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20"
            }`}
          >
            {r.is_approved ? <EyeOff className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
            <span>{r.is_approved ? "Masquer" : "Approuver"}</span>
          </button>
          <button
            onClick={() => handleDelete(r)}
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
            <Star className="w-6 h-6 text-primary" />
            <span>Modération des Avis Clients</span>
          </h1>
          <p className="text-muted text-xs mt-1">
            Validez ou masquez les avis et évaluations laissés par les clients sur les fiches produits.
          </p>
        </div>
      </div>

      {/* Data Table */}
      <AdminDataTable
        data={reviews}
        columns={columns}
        searchPlaceholder="Rechercher par produit ou auteur..."
        searchField="client_name"
        loading={loading}
      />
    </div>
  );
}
