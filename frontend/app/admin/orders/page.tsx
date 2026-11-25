"use client";

import { API_BASE_URL } from "../../../utils/config";
import React, { useState, useEffect } from "react";
import { ShoppingCart, Eye, FileText, CheckCircle, Clock, Truck, XCircle } from "lucide-react";
import { useAuth } from "../../../components/AuthContext";
import AdminDataTable, { ColumnDef } from "../../../components/admin/AdminDataTable";
import AdminModal from "../../../components/admin/AdminModal";
import AdminToast, { ToastMessage } from "../../../components/admin/AdminToast";

interface OrderItem {
  id: number;
  product_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

interface Order {
  id: number;
  order_number: string;
  customer_id?: number;
  total_amount: number;
  discount_amount: number;
  status: string;
  shipping_address?: string;
  payment_method: string;
  payment_status: string;
  created_at: string;
  items: OrderItem[];
}

export default function AdminOrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: "success" | "error" | "info", title: string, message?: string) => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), type, title, message }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const fetchOrders = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/orders/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Erreur réseau", "Impossible de charger les commandes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [token]);

  const handleUpdateStatus = async (orderId: number, newStatus: string, paymentStatus?: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus, payment_status: paymentStatus })
      });

      if (res.ok) {
        addToast("success", "Statut mis à jour", `La commande #${orderId} est maintenant '${newStatus}'.`);
        fetchOrders();
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder({ ...selectedOrder, status: newStatus, payment_status: paymentStatus || selectedOrder.payment_status });
        }
      } else {
        addToast("error", "Erreur", "Impossible de modifier le statut.");
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Erreur réseau", "Connexion au serveur impossible.");
    }
  };

  const columns: ColumnDef<Order>[] = [
    {
      header: "N° Commande",
      accessorKey: "order_number",
      cell: (o) => (
        <div>
          <span className="font-bold font-mono text-foreground text-xs block">{o.order_number}</span>
          <span className="text-[10px] text-muted">{new Date(o.created_at).toLocaleDateString()}</span>
        </div>
      )
    },
    {
      header: "Montant Total",
      cell: (o) => (
        <span className="font-extrabold text-emerald-400">
          {Number(o.total_amount).toLocaleString("fr-FR")} GNF
        </span>
      )
    },
    {
      header: "Paiement",
      cell: (o) => (
        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
          o.payment_status === "paye" ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"
        }`}>
          {o.payment_status === "paye" ? "Payé" : "Non payé"} ({o.payment_method})
        </span>
      )
    },
    {
      header: "Statut Commande",
      cell: (o) => {
        const statuses: Record<string, { label: string; color: string }> = {
          en_attente: { label: "En attente", color: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
          confirmee: { label: "Confirmée", color: "bg-sky-500/10 text-sky-400 border-sky-500/20" },
          expediee: { label: "Expédiée", color: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" },
          livree: { label: "Livrée", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
          annulee: { label: "Annulée", color: "bg-rose-500/10 text-rose-400 border-rose-500/20" }
        };
        const s = statuses[o.status] || { label: o.status, color: "bg-slate-500/10 text-muted" };
        return (
          <span className={`px-2.5 py-1 rounded-full border text-[11px] font-bold ${s.color}`}>
            {s.label}
          </span>
        );
      }
    },
    {
      header: "Actions",
      cell: (o) => (
        <button
          onClick={() => {
            setSelectedOrder(o);
            setIsDetailOpen(true);
          }}
          className="flex items-center space-x-1.5 px-3 py-1.5 bg-card dark:bg-white/5 hover:bg-foreground/10 dark:hover:bg-white/10 border border-border dark:border-white/10 rounded-xl text-xs font-semibold text-foreground/80 transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Détails</span>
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
            <ShoppingCart className="w-6 h-6 text-primary" />
            <span>Gestion des Commandes</span>
          </h1>
          <p className="text-muted text-xs mt-1">
            Suivi des ventes, traitement des commandes et facturation client.
          </p>
        </div>
      </div>

      {/* Table */}
      <AdminDataTable
        data={orders}
        columns={columns}
        searchPlaceholder="Rechercher par N° commande..."
        searchField="order_number"
        loading={loading}
      />

      {/* Detail & Invoice Modal */}
      {selectedOrder && (
        <AdminModal
          isOpen={isDetailOpen}
          onClose={() => setIsDetailOpen(false)}
          title={`Commande #${selectedOrder.order_number}`}
          subtitle={`Passée le ${new Date(selectedOrder.created_at).toLocaleString()}`}
          maxWidth="2xl"
        >
          <div className="space-y-6 text-xs">
            {/* Status Controller */}
            <div className="bg-card dark:bg-white/5 border border-border dark:border-white/10 p-4 rounded-xl flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-muted block mb-1 font-semibold">Changer le statut :</span>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleUpdateStatus(selectedOrder.id, "confirmee")}
                    className="px-2.5 py-1 bg-sky-500/20 text-sky-300 border border-sky-500/30 rounded-lg hover:bg-sky-500/30"
                  >
                    Confirmée
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedOrder.id, "expediee")}
                    className="px-2.5 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-lg hover:bg-indigo-500/30"
                  >
                    Expédiée
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedOrder.id, "livree", "paye")}
                    className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-lg hover:bg-emerald-500/30"
                  >
                    Livrée & Payée
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedOrder.id, "annulee")}
                    className="px-2.5 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-lg hover:bg-rose-500/30"
                  >
                    Annulée
                  </button>
                </div>
              </div>
            </div>

            {/* Items List */}
            <div>
              <h4 className="font-bold text-foreground/80 mb-2 uppercase tracking-wider text-[11px]">Articles commandés</h4>
              <div className="bg-card dark:bg-white/5 border border-border dark:border-white/5 rounded-xl divide-y divide-border dark:divide-white/5">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="p-3 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-foreground block">{item.product_name}</span>
                      <span className="text-muted">{Number(item.unit_price).toLocaleString("fr-FR")} GNF x {item.quantity}</span>
                    </div>
                    <span className="font-extrabold text-emerald-400">
                      {Number(item.subtotal).toLocaleString("fr-FR")} GNF
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Total summary */}
            <div className="bg-card dark:bg-white/5 p-4 rounded-xl flex justify-between items-center text-sm font-bold border border-border dark:border-white/10">
              <span className="text-foreground/80">Total Général</span>
              <span className="text-emerald-400 font-display text-base">
                {Number(selectedOrder.total_amount).toLocaleString("fr-FR")} GNF
              </span>
            </div>

            {/* Print Invoice Button */}
            <div className="flex justify-end pt-2">
              <button
                onClick={() => window.print()}
                className="flex items-center space-x-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl text-xs"
              >
                <FileText className="w-4 h-4" />
                <span>Imprimer la Facture</span>
              </button>
            </div>
          </div>
        </AdminModal>
      )}
    </div>
  );
}
