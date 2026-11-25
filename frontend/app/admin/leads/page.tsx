"use client";

import { API_BASE_URL } from "../../../utils/config";
import React, { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { 
  FileText, MessageSquare, Mail, Trash2, CheckCircle2, 
  Clock, AlertCircle, RefreshCw, ChevronRight, User, Phone, X, Copy, Send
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

  // Modal State for replying to quotes/contacts
  const [replyLead, setReplyLead] = useState<{
    id: number;
    type: "quote" | "contact";
    full_name: string;
    email: string;
    phone: string;
    product_name?: string;
    user_message: string;
  } | null>(null);

  const [offerPrice, setOfferPrice] = useState("");
  const [offerDetails, setOfferDetails] = useState("Intel Core i7 - 16 Go RAM - 512 Go SSD - Garantie 1 an - Neuf scellé carton");
  const [copied, setCopied] = useState(false);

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
        fetch(`${API_BASE_URL}/leads/quotes`, { headers }),
        fetch(`${API_BASE_URL}/leads/contact`, { headers }),
        fetch(`${API_BASE_URL}/leads/newsletter`, { headers })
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
      const res = await fetch(`${API_BASE_URL}/leads/quotes/${id}/status?status=${newStatus}`, {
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

  const handleUpdateContactStatus = async (id: number, isRead: boolean) => {
    if (!token) return;
    setUpdatingId(id);
    try {
      const res = await fetch(`${API_BASE_URL}/leads/contact/${id}/status?is_read=${isRead}`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setContacts(prev => prev.map(c => c.id === id ? { ...c, is_read: isRead } : c));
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

  const openReplyModal = (lead: any, type: "quote" | "contact") => {
    const title = lead.product?.name || lead.service?.name || lead.subject || "Votre demande";
    const fullContent = `${title} ${lead.message || ""}`.toLowerCase();

    let defaultDetails = "Produit & Service de qualité avec Cellou Store";
    if (fullContent.includes("routeur") || fullContent.includes("router") || fullContent.includes("wifi") || fullContent.includes("réseau")) {
      defaultDetails = "Routeur Wi-Fi High Speed - Couverture Étendue - Neuf scellé - Garantie 1 an";
    } else if (fullContent.includes("pc") || fullContent.includes("probook") || fullContent.includes("elitebook") || fullContent.includes("laptop") || fullContent.includes("hp") || fullContent.includes("dell") || fullContent.includes("macbook")) {
      defaultDetails = "Intel Core i7 - 16 Go RAM - 512 Go SSD - Neuf scellé carton - Garantie 1 an";
    } else if (fullContent.includes("iphone") || fullContent.includes("samsung") || fullContent.includes("phone") || fullContent.includes("téléphone") || fullContent.includes("mobile")) {
      defaultDetails = "128 Go / 256 Go - Original scellé - Garantie 1 an Cellou Store";
    } else if (lead.subject) {
      defaultDetails = `Information concernant : ${lead.subject}`;
    }

    setReplyLead({
      id: lead.id,
      type,
      full_name: lead.full_name,
      email: lead.email,
      phone: lead.phone || "",
      product_name: title,
      user_message: lead.message
    });
    setOfferDetails(defaultDetails);
    setOfferPrice("");
    setCopied(false);
  };

  const generateMessageText = () => {
    if (!replyLead) return "";
    const priceText = offerPrice ? `${parseInt(offerPrice).toLocaleString("fr-FR")} GNF` : "[Prix à préciser] GNF";

    if (replyLead.type === "quote") {
      return `Bonjour M. ${replyLead.full_name},

Suite à votre demande de devis sur Cellou Store concernant : "${replyLead.product_name}".

Voici notre meilleure offre commerciale :
📌 Modèle / Configuration : ${offerDetails}
💰 Tarif proposé : ${priceText}
📍 Retrait gratuit en boutique : Marché Central de Labé, en face d'OraBank

Nous restons à votre disposition au +224 629 19 52 03 / +224 622 37 33 31 pour valider votre commande.

Cordialement,
L'équipe Cellou Store`;
    } else {
      return `Bonjour M. ${replyLead.full_name},

Merci d'avoir contacté Cellou Store concernant : "${replyLead.product_name}".

En réponse à votre demande ("${replyLead.user_message}") :
📌 Détails & Réponses : ${offerDetails}
${offerPrice ? `💰 Tarif proposé : ${priceText}\n` : ""}
Nous restons à votre disposition au +224 629 19 52 03 / +224 622 37 33 31 pour tout renseignement complémentaire.

Cordialement,
L'équipe Cellou Store`;
    }
  };


  const handleCopyMessage = () => {
    const text = generateMessageText();
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendWhatsApp = () => {
    if (!replyLead) return;
    const cleanPhone = replyLead.phone.replace(/[^0-9]/g, "");
    const message = generateMessageText();
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`, "_blank");
    if (replyLead.type === "quote") {
      handleUpdateQuoteStatus(replyLead.id, "traité");
    } else {
      handleUpdateContactStatus(replyLead.id, true);
    }
  };

  const handleSendEmail = () => {
    if (!replyLead) return;
    const subject = `Offre de Devis Cellou Store - ${replyLead.product_name}`;
    const body = generateMessageText();
    window.open(`mailto:${replyLead.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
    if (replyLead.type === "quote") {
      handleUpdateQuoteStatus(replyLead.id, "traité");
    } else {
      handleUpdateContactStatus(replyLead.id, true);
    }
  };

  return (
    <div className="space-y-8 text-foreground relative">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-extrabold tracking-tight">Boîte de réception (Leads)</h1>
          <p className="text-muted text-xs mt-1">
            Gérez les demandes de devis, les messages de contact et la newsletter.
          </p>
        </div>
        <button
          onClick={loadLeads}
          className="flex items-center space-x-1.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-foreground/80 hover:bg-foreground/10 dark:hover:bg-white/10 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Rafraîchir</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border dark:border-white/5 pb-0.5 space-x-6 text-sm font-semibold">
        <button
          onClick={() => switchTab("quotes")}
          className={`pb-3 relative transition-all ${
            activeTab === "quotes" ? "text-primary font-bold" : "text-muted hover:text-foreground"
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
            activeTab === "contacts" ? "text-primary font-bold" : "text-muted hover:text-foreground"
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
            activeTab === "newsletter" ? "text-primary font-bold" : "text-muted hover:text-foreground"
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
              <div key={i} className="h-20 bg-card dark:bg-white/5 border border-border dark:border-white/5 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : activeTab === "quotes" ? (
          quotes.length === 0 ? (
            <div className="text-center py-16 bg-card dark:bg-white/5 rounded-2xl border border-border dark:border-white/5 p-6">
              <FileText className="w-10 h-10 text-muted mx-auto mb-3" />
              <p className="text-muted text-xs">Aucune demande de devis reçue.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {quotes.map((q) => {
                const isPending = q.status === "nouveau" || q.status === "pending" || !q.status;
                return (
                  <div
                    key={q.id}
                    className="bg-card dark:bg-white/5 border border-border dark:border-white/5 rounded-2xl p-6 flex flex-col md:flex-row justify-between gap-6"
                  >
                    <div className="space-y-3 flex-grow">
                      <div className="flex items-center space-x-3">
                        <span className="font-bold text-sm text-foreground">{q.full_name}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          isPending
                            ? "bg-amber-500/10 text-amber-500"
                            : "bg-emerald-500/10 text-emerald-500"
                        }`}>
                          {isPending ? "En attente" : "Traité"}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-muted">
                        <span className="flex items-center"><Phone className="w-3.5 h-3.5 mr-1.5 text-muted" /> {q.phone}</span>
                        <span className="flex items-center"><Mail className="w-3.5 h-3.5 mr-1.5 text-muted" /> {q.email}</span>
                        {q.product && <span className="sm:col-span-2">Produit : <strong className="text-foreground/80">{q.product.name}</strong></span>}
                        {q.service && <span className="sm:col-span-2">Service : <strong className="text-foreground/80">{q.service.name}</strong></span>}
                      </div>

                      <div className="bg-card dark:bg-white/5 border border-border dark:border-white/5 rounded-xl p-4 text-xs text-foreground/80 leading-relaxed">
                        {q.message}
                      </div>
                    </div>

                    <div className="flex flex-col md:flex-row justify-end items-stretch md:items-center gap-2 shrink-0">
                      <button
                        onClick={() => openReplyModal(q, "quote")}
                        className="flex items-center justify-center space-x-1.5 bg-[#25D366] hover:bg-[#20ba5a] text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm"
                      >
                        <MessageSquare className="w-3.5 h-3.5 fill-white" />
                        <span>Répondre WhatsApp</span>
                      </button>

                      <button
                        onClick={() => openReplyModal(q, "quote")}
                        className="flex items-center justify-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Répondre Email</span>
                      </button>

                      {isPending ? (
                        <button
                          onClick={() => handleUpdateQuoteStatus(q.id, "traité")}
                          disabled={updatingId === q.id}
                          className="flex items-center justify-center space-x-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Marquer comme traité</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUpdateQuoteStatus(q.id, "nouveau")}
                          disabled={updatingId === q.id}
                          className="flex items-center justify-center space-x-1.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 text-foreground/80 px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                        >
                          <Clock className="w-4 h-4" />
                          <span>Remettre en attente</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : activeTab === "contacts" ? (
          contacts.length === 0 ? (
            <div className="text-center py-16 bg-card dark:bg-white/5 rounded-2xl border border-border dark:border-white/5 p-6">
              <MessageSquare className="w-10 h-10 text-muted mx-auto mb-3" />
              <p className="text-muted text-xs">Aucun message de contact reçu.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {contacts.map((c) => {
                const isNew = !c.is_read;
                return (
                  <div
                    key={c.id}
                    className="bg-card dark:bg-white/5 border border-border dark:border-white/5 rounded-2xl p-6 flex flex-col md:flex-row justify-between gap-6"
                  >
                    <div className="space-y-3 flex-grow">
                      <div className="flex items-center space-x-3">
                        <span className="font-bold text-sm text-foreground">{c.full_name}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          isNew
                            ? "bg-amber-500/10 text-amber-500"
                            : "bg-emerald-500/10 text-emerald-500"
                        }`}>
                          {isNew ? "Nouveau" : "Répondu"}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-muted">
                        <span className="flex items-center"><Phone className="w-3.5 h-3.5 mr-1.5 text-muted" /> {c.phone || "Non spécifié"}</span>
                        <span className="flex items-center"><Mail className="w-3.5 h-3.5 mr-1.5 text-muted" /> {c.email}</span>
                        <span className="sm:col-span-2">Sujet : <strong className="text-foreground/80">{c.subject}</strong></span>
                      </div>

                      <div className="bg-card dark:bg-white/5 border border-border dark:border-white/5 rounded-xl p-4 text-xs text-foreground/80 leading-relaxed">
                        {c.message}
                      </div>
                    </div>

                    <div className="flex flex-col md:flex-row justify-end items-stretch md:items-center gap-2 shrink-0">
                      <button
                        onClick={() => openReplyModal(c, "contact")}
                        className="flex items-center justify-center space-x-1.5 bg-[#25D366] hover:bg-[#20ba5a] text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm"
                      >
                        <MessageSquare className="w-3.5 h-3.5 fill-white" />
                        <span>Répondre WhatsApp</span>
                      </button>

                      <button
                        onClick={() => openReplyModal(c, "contact")}
                        className="flex items-center justify-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Répondre Email</span>
                      </button>

                      {isNew ? (
                        <button
                          onClick={() => handleUpdateContactStatus(c.id, true)}
                          disabled={updatingId === c.id}
                          className="flex items-center justify-center space-x-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Marquer comme répondu</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUpdateContactStatus(c.id, false)}
                          disabled={updatingId === c.id}
                          className="flex items-center justify-center space-x-1.5 bg-card dark:bg-white/5 border border-border dark:border-white/10 text-foreground/80 px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                        >
                          <Clock className="w-4 h-4" />
                          <span>Marquer comme nouveau</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          subscribers.length === 0 ? (

            <div className="text-center py-16 bg-card dark:bg-white/5 rounded-2xl border border-border dark:border-white/5 p-6">
              <Mail className="w-10 h-10 text-muted mx-auto mb-3" />
              <p className="text-muted text-xs">Aucun inscrit à la newsletter.</p>
            </div>
          ) : (
            <div className="bg-card dark:bg-white/5 border border-border dark:border-white/5 rounded-2xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-card dark:bg-white/5 border-b border-border dark:border-white/10 text-muted">
                    <th className="p-4 font-bold uppercase tracking-wider">Adresse email</th>
                    <th className="p-4 font-bold uppercase tracking-wider">Date d'inscription</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border dark:divide-white/5">
                  {subscribers.map((sub) => (
                    <tr key={sub.id} className="hover:bg-foreground/5 dark:hover:bg-white/5">
                      <td className="p-4 font-semibold text-foreground/90">{sub.email}</td>
                      <td className="p-4 text-muted">{new Date(sub.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>

      {/* Interactive Reply Modal */}
      {replyLead && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3 className="text-lg font-display font-extrabold text-foreground flex items-center space-x-2">
                  <span>Envoyer un devis / Répondre</span>
                </h3>
                <p className="text-xs text-muted">
                  Destinataire : <strong className="text-foreground/90">{replyLead.full_name}</strong> ({replyLead.phone || replyLead.email})
                </p>
              </div>
              <button
                onClick={() => setReplyLead(null)}
                className="p-2 rounded-full hover:bg-foreground/5 text-muted hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Demande initiale du client */}
            <div className="bg-foreground/5 rounded-2xl p-4 border border-border space-y-1">
              <span className="text-[11px] font-bold text-primary uppercase tracking-wider">Message du client :</span>
              <p className="text-xs text-foreground/80 italic">"{replyLead.user_message}"</p>
            </div>

            {/* Form Inputs */}
            <div className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="block font-bold text-foreground/80 uppercase tracking-wider">Prix Proposé (GNF)</label>
                <input
                  type="number"
                  placeholder="Ex: 7500000"
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  className="w-full bg-card border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-foreground/80 uppercase tracking-wider">Détails / Configuration</label>
                <input
                  type="text"
                  placeholder="Ex: Intel Core i7 - 16 Go RAM - 512 Go SSD"
                  value={offerDetails}
                  onChange={(e) => setOfferDetails(e.target.value)}
                  className="w-full bg-card border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary"
                />
              </div>

              {/* Message Live Preview */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block font-bold text-foreground/80 uppercase tracking-wider">Aperçu du message généré</label>
                  <button
                    onClick={handleCopyMessage}
                    className="flex items-center space-x-1 text-primary hover:underline text-[11px] font-bold"
                  >
                    <Copy className="w-3 h-3" />
                    <span>{copied ? "Copié !" : "Copier le texte"}</span>
                  </button>
                </div>
                <textarea
                  readOnly
                  rows={7}
                  value={generateMessageText()}
                  className="w-full bg-card border border-border rounded-2xl p-4 text-xs text-foreground/80 font-mono focus:outline-none leading-relaxed"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                onClick={handleSendWhatsApp}
                className="flex items-center justify-center space-x-2 bg-[#25D366] hover:bg-[#20ba5a] text-white py-3 rounded-xl font-bold text-xs shadow-lg transition-all"
              >
                <MessageSquare className="w-4 h-4 fill-white" />
                <span>Ouvrir dans WhatsApp</span>
              </button>

              <button
                onClick={handleSendEmail}
                className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold text-xs shadow-lg transition-all"
              >
                <Mail className="w-4 h-4" />
                <span>Envoyer par Email</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
