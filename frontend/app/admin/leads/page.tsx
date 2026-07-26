"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { 
  FileText, MessageSquare, Mail, Trash2, CheckCircle2, 
  Clock, AlertCircle, RefreshCw, ChevronRight, User, Phone
} from "lucide-react";
import { useAuth } from "../../../components/AuthContext";

type ActiveTab = "quotes" | "contacts" | "newsletter";

export default function LeadsInbox() {
  const { token } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<ActiveTab>("quotes");
  const [quotes, setQuotes] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "contacts" || tab === "newsletter") {
      setActiveTab(tab);
    } else {
      setActiveTab("quotes");
    }
  }, [searchParams]);

  const loadLeads = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [qRes, cRes, nRes] = await Promise.all([
        fetch("http://localhost:8000/api/v1/leads/quotes", { headers }),
        fetch("http://localhost:8000/api/v1/leads/contact", { headers }),
        fetch("http://localhost:8000/api/v1/leads/newsletter", { headers })
      ]);

      if (qRes.ok) setQuotes(await qRes.json());
      if (cRes.ok) setContacts(await cRes.json());
      if (nRes.ok) setSubscribers(await nRes.json());
    } catch (err) {
      console.error("Error loading leads", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, [token]);

  const handleUpdateQuoteStatus = async (id: number, newStatus: string) => {
    if (!token) return;
    setUpdatingId(id);
    try {
      const res = await fetch(`http://localhost:8000/api/v1/leads/quotes/${id}/status?status=${newStatus}`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setQuotes(prev => prev.map(q => q.id === id ? { ...q, status: newStatus } : q));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleUpdateContactStatus = async (id: number, newStatus: string) => {
    if (!token) return;
    setUpdatingId(id);
    try {
      const res = await fetch(`http://localhost:8000/api/v1/leads/contact/${id}/status?status=${newStatus}`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setContacts(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  const switchTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    router.push(`/admin/leads?tab=${tab}`);
  };

  return (
    <div className="space-y-8 text-white">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-extrabold tracking-tight">Boîte de réception (Leads)</h1>
          <p className="text-slate-400 text-xs mt-1">
            Gérez les demandes de devis, les messages de contact et la newsletter.
          </p>
        </div>
        <button
          onClick={loadLeads}
          className="flex items-center space-x-1.5 bg-white/5 border border-white/10 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:bg-white/10 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Rafraîchir</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5 pb-0.5 space-x-6 text-sm font-semibold">
        <button
          onClick={() => switchTab("quotes")}
          className={`pb-3 relative transition-all ${
            activeTab === "quotes" ? "text-primary font-bold" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <span>Demandes de Devis ({quotes.length})</span>
          {activeTab === "quotes" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
          )}
        </button>

        <button
          onClick={() => switchTab("contacts")}
          className={`pb-3 relative transition-all ${
            activeTab === "contacts" ? "text-primary font-bold" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <span>Messages de Contact ({contacts.length})</span>
          {activeTab === "contacts" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
          )}
        </button>

        <button
          onClick={() => switchTab("newsletter")}
          className={`pb-3 relative transition-all ${
            activeTab === "newsletter" ? "text-primary font-bold" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <span>Newsletter ({subscribers.length})</span>
          {activeTab === "newsletter" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
          )}
        </button>
      </div>

      {/* Content panel */}
      <div className="space-y-4">
        {loading ? (
          <div className="space-y-4">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="h-20 bg-white/5 border border-white/5 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : activeTab === "quotes" ? (
          quotes.length === 0 ? (
            <div className="text-center py-16 bg-white/5 rounded-2xl border border-white/5 p-6">
              <FileText className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500 text-xs">Aucune demande de devis reçue.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {quotes.map((q) => (
                <div
                  key={q.id}
                  className="bg-white/5 border border-white/5 rounded-2xl p-6 flex flex-col md:flex-row justify-between gap-6"
                >
                  <div className="space-y-3 flex-grow">
                    <div className="flex items-center space-x-3">
                      <span className="font-bold text-sm text-slate-100">{q.full_name}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        q.status === "pending"
                          ? "bg-amber-500/10 text-amber-500"
                          : "bg-emerald-500/10 text-emerald-500"
                      }`}>
                        {q.status === "pending" ? "En attente" : "Traité"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-slate-400">
                      <span className="flex items-center"><Phone className="w-3.5 h-3.5 mr-1.5 text-slate-500" /> {q.phone}</span>
                      <span className="flex items-center"><Mail className="w-3.5 h-3.5 mr-1.5 text-slate-500" /> {q.email}</span>
                      {q.product && <span className="sm:col-span-2">Produit : <strong className="text-slate-300">{q.product.name}</strong></span>}
                      {q.service && <span className="sm:col-span-2">Service : <strong className="text-slate-300">{q.service.name}</strong></span>}
                    </div>

                    <div className="bg-white/5 border border-white/5 rounded-xl p-4 text-xs text-slate-300 leading-relaxed">
                      {q.message}
                    </div>
                  </div>

                  <div className="flex flex-row md:flex-col justify-end gap-2 shrink-0">
                    {q.status === "pending" ? (
                      <button
                        onClick={() => handleUpdateQuoteStatus(q.id, "completed")}
                        disabled={updatingId === q.id}
                        className="flex items-center space-x-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Marquer comme traité</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleUpdateQuoteStatus(q.id, "pending")}
                        disabled={updatingId === q.id}
                        className="flex items-center space-x-1.5 bg-white/5 border border-white/10 text-slate-300 px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                      >
                        <Clock className="w-4 h-4" />
                        <span>Remettre en attente</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : activeTab === "contacts" ? (
          contacts.length === 0 ? (
            <div className="text-center py-16 bg-white/5 rounded-2xl border border-white/5 p-6">
              <MessageSquare className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500 text-xs">Aucun message de contact reçu.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {contacts.map((c) => (
                <div
                  key={c.id}
                  className="bg-white/5 border border-white/5 rounded-2xl p-6 flex flex-col md:flex-row justify-between gap-6"
                >
                  <div className="space-y-3 flex-grow">
                    <div className="flex items-center space-x-3">
                      <span className="font-bold text-sm text-slate-100">{c.full_name}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        c.status === "pending"
                          ? "bg-amber-500/10 text-amber-500"
                          : "bg-emerald-500/10 text-emerald-500"
                      }`}>
                        {c.status === "pending" ? "Nouveau" : "Répondu"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-slate-400">
                      <span className="flex items-center"><Phone className="w-3.5 h-3.5 mr-1.5 text-slate-500" /> {c.phone || "Non spécifié"}</span>
                      <span className="flex items-center"><Mail className="w-3.5 h-3.5 mr-1.5 text-slate-500" /> {c.email}</span>
                      <span className="sm:col-span-2">Sujet : <strong className="text-slate-300">{c.subject}</strong></span>
                    </div>

                    <div className="bg-white/5 border border-white/5 rounded-xl p-4 text-xs text-slate-300 leading-relaxed">
                      {c.message}
                    </div>
                  </div>

                  <div className="flex flex-row md:flex-col justify-end gap-2 shrink-0">
                    {c.status === "pending" ? (
                      <button
                        onClick={() => handleUpdateContactStatus(c.id, "completed")}
                        disabled={updatingId === c.id}
                        className="flex items-center space-x-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Marquer comme répondu</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleUpdateContactStatus(c.id, "pending")}
                        disabled={updatingId === c.id}
                        className="flex items-center space-x-1.5 bg-white/5 border border-white/10 text-slate-300 px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                      >
                        <Clock className="w-4 h-4" />
                        <span>Marquer comme nouveau</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          subscribers.length === 0 ? (
            <div className="text-center py-16 bg-white/5 rounded-2xl border border-white/5 p-6">
              <Mail className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500 text-xs">Aucun inscrit à la newsletter.</p>
            </div>
          ) : (
            <div className="bg-white/5 border border-white/5 rounded-2xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-white/5 border-b border-white/10 text-slate-400">
                    <th className="p-4 font-bold uppercase tracking-wider">Adresse email</th>
                    <th className="p-4 font-bold uppercase tracking-wider">Date d'inscription</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {subscribers.map((sub) => (
                    <tr key={sub.id} className="hover:bg-white/5">
                      <td className="p-4 font-semibold text-slate-200">{sub.email}</td>
                      <td className="p-4 text-slate-400">{new Date(sub.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>
    </div>
  );
}
