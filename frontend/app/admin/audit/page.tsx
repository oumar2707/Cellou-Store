"use client";

import { API_BASE_URL } from "../../../utils/config";
import React, { useState, useEffect } from "react";
import { ShieldCheck, History, Filter, User, Calendar, Activity } from "lucide-react";
import { useAuth } from "../../../components/AuthContext";
import AdminDataTable, { ColumnDef } from "../../../components/admin/AdminDataTable";
import AdminToast, { ToastMessage } from "../../../components/admin/AdminToast";

interface AuditLogItem {
  id: number;
  user_id?: number;
  user_name?: string;
  action: string;
  target_type: string;
  target_id?: number;
  details?: string;
  created_at: string;
}

export default function AdminAuditLogsPage() {
  const { token, user } = useAuth();
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState("");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: "success" | "error" | "info", title: string, message?: string) => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), type, title, message }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const fetchAuditLogs = async () => {
    if (!token) return;
    setLoading(true);
    try {
      let url = `${API_BASE_URL}/audit-logs/?limit=100`;
      if (actionFilter) {
        url += `&action=${actionFilter}`;
      }

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs || []);
        setTotal(data.total || 0);
      } else {
        addToast("error", "Accès refusé", "Seuls les Super Administrateurs peuvent consulter le journal d'audit.");
      }
    } catch (err) {
      console.error(err);
      addToast("error", "Erreur réseau", "Impossible de charger le journal d'audit.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, [token, actionFilter]);

  const columns: ColumnDef<AuditLogItem>[] = [
    {
      header: "Horodatage",
      cell: (l) => (
        <span className="text-muted font-mono text-[11px] flex items-center space-x-1">
          <Calendar className="w-3 h-3 text-muted mr-1" />
          {new Date(l.created_at).toLocaleString()}
        </span>
      )
    },
    {
      header: "Administrateur",
      accessorKey: "user_name",
      cell: (l) => (
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary text-[10px] font-bold">
            <User className="w-3 h-3" />
          </div>
          <span className="font-bold text-foreground text-xs">{l.user_name || "Système"}</span>
        </div>
      )
    },
    {
      header: "Action",
      cell: (l) => {
        const actionColors: Record<string, string> = {
          CREATE: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
          UPDATE: "bg-sky-500/10 text-sky-400 border-sky-500/20",
          DELETE: "bg-rose-500/10 text-rose-400 border-rose-500/20",
          APPROVE: "bg-teal-500/10 text-teal-400 border-teal-500/20",
          BLOCK: "bg-amber-500/10 text-amber-400 border-amber-500/20"
        };
        const badgeStyle = actionColors[l.action] || "bg-slate-500/10 text-muted border-slate-500/20";
        return (
          <span className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-extrabold border ${badgeStyle}`}>
            {l.action}
          </span>
        );
      }
    },
    {
      header: "Cible",
      cell: (l) => (
        <span className="text-foreground/80 font-mono text-xs uppercase font-bold tracking-wider">
          {l.target_type} {l.target_id ? `#${l.target_id}` : ""}
        </span>
      )
    },
    {
      header: "Détails de l'opérateur",
      cell: (l) => <p className="text-foreground/80 text-xs font-sans">{l.details || "-"}</p>
    }
  ];

  return (
    <div className="space-y-6 text-foreground">
      <AdminToast toasts={toasts} onDismiss={removeToast} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold flex items-center space-x-2.5">
            <ShieldCheck className="w-6 h-6 text-primary" />
            <span>Journal d'Audit & Sécurité</span>
          </h1>
          <p className="text-muted text-xs mt-1">
            Traçabilité complète des actions administratives effectuées sur le back-office ({total} entrée(s)).
          </p>
        </div>

        {/* Filter Dropdown */}
        <div className="flex items-center space-x-2 bg-card dark:bg-white/5 border border-border dark:border-white/10 px-3 py-1.5 rounded-xl">
          <Filter className="w-4 h-4 text-muted" />
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="bg-transparent text-xs text-foreground focus:outline-none cursor-pointer"
          >
            <option value="" className="bg-card">Toutes les actions</option>
            <option value="CREATE" className="bg-card">CREATE (Création)</option>
            <option value="UPDATE" className="bg-card">UPDATE (Modification)</option>
            <option value="DELETE" className="bg-card">DELETE (Suppression)</option>
            <option value="APPROVE" className="bg-card">APPROVE (Approbation)</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      <AdminDataTable
        data={logs}
        columns={columns}
        searchPlaceholder="Rechercher dans les journaux d'audit..."
        searchField="details"
        loading={loading}
      />
    </div>
  );
}
