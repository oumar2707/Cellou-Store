"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  User as UserIcon,
  Package,
  Heart,
  MapPin,
  Settings,
  LogOut,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  ShoppingBag,
  Plus,
  Trash2,
  Edit3,
  ShieldCheck,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  Sparkles,
  Bell,
  MessageSquare,
  FileText,
  Camera,
  Loader2
} from "lucide-react";


import Header from "../../components/Header";
import Footer from "../../components/Footer";
import WhatsAppButton from "../../components/WhatsAppButton";
import { useAuth, API_BASE } from "../../components/AuthContext";
import { useCart } from "../../components/CartContext";
import { useWishlist } from "../../components/WishlistContext";
import { useSiteSettings } from "../../components/SiteSettingsContext";
import { whatsappHref } from "../../utils/site";
import PasswordInput from "../../components/PasswordInput";
import { useToast } from "../../components/ToastContext";
import Pagination, { usePagination, useCenterActive } from "../../components/Pagination";

/** Recadre la photo en carré et la réduit (les photos de téléphone pèsent souvent plusieurs Mo). */
async function resizeImage(file: File, size: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const target = Math.min(size, side);
  const canvas = document.createElement("canvas");
  canvas.width = target;
  canvas.height = target;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Votre navigateur ne permet pas de traiter cette photo.");
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, target, target);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Impossible de préparer la photo."))), "image/jpeg", 0.85)
  );
}

function CompteContent() {
  const { user, token, logout, refreshUser, isLoading } = useAuth();
  const site = useSiteSettings();

  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useWishlist();
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeTab = searchParams.get("tab") || "profile";

  // Profil
  const [profileData, setProfileData] = useState({
    full_name: "",
    email: "",
    phone: "",
    address: "",
    city: "Labé"
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const toast = useToast();

  // Photo de profil
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);

  // Mot de passe
  const [pwdData, setPwdData] = useState({
    current_password: "",
    new_password: "",
    confirm_password: ""
  });
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdError, setPwdError] = useState<string | null>(null);

  // Commandes
  const [orders, setOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [orderFilter, setOrderFilter] = useState<string>("all");

  // Adresses
  const [addresses, setAddresses] = useState<any[]>([]);
  const [addressesLoading, setAddressesLoading] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState<any | null>(null);
  const [addressForm, setAddressForm] = useState({
    title: "Domicile",
    full_name: "",
    phone: "",
    address: "",
    city: "Labé",
    is_default: false
  });

  // Redirection vers la connexion si non connecté
  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/compte/connexion");
    }
  }, [user, isLoading, router]);

  // Formulaire de profil prérempli
  useEffect(() => {
    if (user) {
      setProfileData({
        full_name: user.full_name || "",
        email: user.email || "",
        phone: user.customer?.phone || "",
        address: user.customer?.address || "",
        city: user.customer?.city || "Labé"
      });
    }
  }, [user]);

  // Commandes
  const fetchOrders = useCallback(async () => {
    if (!token) return;
    setOrdersLoading(true);
    try {
      const res = await fetch(`${API_BASE}/account/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (e) {
      console.error("Error fetching orders", e);
    } finally {
      setOrdersLoading(false);
    }
  }, [token]);

  // Adresses
  const fetchAddresses = useCallback(async () => {
    if (!token) return;
    setAddressesLoading(true);
    try {
      const res = await fetch(`${API_BASE}/account/addresses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAddresses(data);
      }
    } catch (e) {
      console.error("Error fetching addresses", e);
    } finally {
      setAddressesLoading(false);
    }
  }, [token]);

  // Demandes et notifications du client
  const [myRequests, setMyRequests] = useState<{ quotes: any[]; contacts: any[] }>({ quotes: [], contacts: [] });
  const [requestsLoading, setRequestsLoading] = useState(false);

  // Chargement des demandes
  const fetchMyRequests = useCallback(async () => {
    if (!token) return;
    setRequestsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/leads/my-requests`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMyRequests(data);
      }
    } catch (e) {
      console.error("Error fetching my requests", e);
    } finally {
      setRequestsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (user && token) {
      if (activeTab === "orders") fetchOrders();
      if (activeTab === "addresses") fetchAddresses();
      if (activeTab === "requests") fetchMyRequests();
    }
  }, [activeTab, user, token, fetchOrders, fetchAddresses, fetchMyRequests]);


  // E-mail verification
  const [verifySending, setVerifySending] = useState(false);

  const handleResendVerification = async () => {
    if (!token) return;
    setVerifySending(true);
    try {
      const res = await fetch(`${API_BASE}/auth/resend-verification`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json().catch(() => ({}));
      const text = typeof data.detail === "string" ? data.detail : data.message || "Consultez votre boîte de réception.";
      if (res.ok) toast.success("E-mail de confirmation envoyé", text);
      else toast.error("Envoi impossible", text);
    } catch {
      toast.error("Envoi impossible", "Impossible d'envoyer l'e-mail pour le moment.");
    } finally {
      setVerifySending(false);
    }
  };

  // Actions
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setProfileSaving(true);

    try {
      const res = await fetch(`${API_BASE}/account/me`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          full_name: profileData.full_name,
          phone: profileData.phone,
          address: profileData.address,
          city: profileData.city
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Erreur lors de la mise à jour");
      }

      await refreshUser();
      toast.success("Profil mis à jour", "Vos informations ont bien été enregistrées.");
    } catch (err: any) {
      toast.error("Mise à jour impossible", err.message);
    } finally {
      setProfileSaving(false);
    }
  };

  const handleAvatarSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // permet de choisir à nouveau la même photo
    if (!file || !token) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Format non pris en charge", "Choisissez une photo (JPG, PNG ou WEBP).");
      return;
    }
    setAvatarBusy(true);
    try {
      const image = await resizeImage(file, 512);
      const form = new FormData();
      form.append("file", image, "avatar.jpg");
      const res = await fetch(`${API_BASE}/account/me/avatar`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(typeof err.detail === "string" ? err.detail : "L'envoi de la photo a échoué.");
      }
      await refreshUser();
      toast.success("Photo de profil mise à jour");
    } catch (err: any) {
      toast.error("Envoi impossible", err.message || "L'envoi de la photo a échoué.");
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleAvatarRemove = async () => {
    if (!token) return;
    setAvatarBusy(true);
    try {
      const res = await fetch(`${API_BASE}/account/me/avatar`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error();
      await refreshUser();
      toast.success("Photo de profil retirée");
    } catch {
      toast.error("Suppression impossible", "Réessayez dans un instant.");
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwdData.new_password !== pwdData.confirm_password) {
      setPwdError("Les nouveaux mots de passe ne correspondent pas.");
      return;
    }
    if (pwdData.new_password.length < 8) {
      setPwdError("Le nouveau mot de passe doit faire au moins 8 caractères.");
      return;
    }

    setPwdSaving(true);
    setPwdError(null);

    try {
      const res = await fetch(`${API_BASE}/account/me`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          current_password: pwdData.current_password,
          new_password: pwdData.new_password
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Erreur lors du changement de mot de passe.");
      }

      toast.success("Mot de passe modifié", "Utilisez-le lors de votre prochaine connexion.");
      setPwdData({ current_password: "", new_password: "", confirm_password: "" });
    } catch (err: any) {
      setPwdError(err.message);
    } finally {
      setPwdSaving(false);
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    try {
      if (editingAddress) {
        await fetch(`${API_BASE}/account/addresses/${editingAddress.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(addressForm)
        });
      } else {
        await fetch(`${API_BASE}/account/addresses`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(addressForm)
        });
      }
      toast.success(editingAddress ? "Adresse modifiée" : "Adresse ajoutée");
      setShowAddressModal(false);
      setEditingAddress(null);
      fetchAddresses();
    } catch (e) {
      console.error("Error saving address", e);
      toast.error("Enregistrement impossible", "Réessayez dans un instant.");
    }
  };

  const handleDeleteAddress = async (id: number) => {
    if (!token || !confirm("Voulez-vous vraiment supprimer cette adresse ?")) return;
    try {
      await fetch(`${API_BASE}/account/addresses/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Adresse supprimée");
      fetchAddresses();
    } catch (e) {
      console.error("Error deleting address", e);
    }
  };

  const handleSetDefaultAddress = async (id: number) => {
    if (!token) return;
    try {
      await fetch(`${API_BASE}/account/addresses/${id}/default`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAddresses();
    } catch (e) {
      console.error("Error setting default address", e);
    }
  };

  const filteredOrders = orderFilter === "all"
    ? orders
    : orders.filter((o) => o.status === orderFilter);
  const ordersPager = usePagination(filteredOrders, 5, orderFilter);
  const wishlistPager = usePagination(wishlist, 9);
  const tabsRef = useCenterActive<HTMLElement>(`${activeTab}-${isLoading}-${!!user}`);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const totalRequestsCount = myRequests.quotes.length + myRequests.contacts.length;

  const menuItems = [
    { id: "profile", label: "Mon Profil", icon: UserIcon, count: null },
    { id: "requests", label: "Mes Demandes & Messages", icon: Bell, count: totalRequestsCount },
    { id: "orders", label: "Mes Commandes", icon: Package, count: orders.length },
    { id: "wishlist", label: "Mes Favoris", icon: Heart, count: wishlist.length },
    { id: "addresses", label: "Mes Adresses", icon: MapPin, count: addresses.length },
    { id: "settings", label: "Paramètres & Sécurité", icon: Settings, count: null },
  ];


  const getStatusBadge = (status: string, label: string) => {
    switch (status) {
      case "en_attente":
        return <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20"><Clock className="w-3.5 h-3.5" /><span>{label}</span></span>;
      case "confirmee":
      case "en_preparation":
        return <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-500 border border-blue-500/20"><RefreshCw className="w-3.5 h-3.5 animate-spin" /><span>{label}</span></span>;
      case "expediee":
        return <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-500/10 text-purple-500 border border-purple-500/20"><Truck className="w-3.5 h-3.5" /><span>{label}</span></span>;
      case "livree":
        return <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"><CheckCircle className="w-3.5 h-3.5" /><span>{label}</span></span>;
      case "annulee":
        return <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-500 border border-red-500/20"><XCircle className="w-3.5 h-3.5" /><span>{label}</span></span>;
      default:
        return <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-foreground/10 text-foreground">{label}</span>;
    }
  };

  return (
    <>
      <Header />
      <main className="flex-grow pt-28 pb-20 bg-background text-foreground min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Top Banner Customer Area */}
          <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 mb-8 shadow-sm relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center space-x-5">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                disabled={avatarBusy}
                aria-label="Changer ma photo de profil"
                className="group relative shrink-0 rounded-2xl focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/40"
              >
                <span className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-primary/10 text-primary border-2 border-primary/20 flex items-center justify-center text-3xl font-black overflow-hidden shadow-inner">
                  {user.customer?.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img decoding="async" src={user.customer.avatar_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    user.full_name?.charAt(0).toUpperCase() || "C"
                  )}
                </span>
                <span className="absolute inset-0 rounded-2xl bg-secondary/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  {avatarBusy ? <Loader2 className="w-6 h-6 animate-spin" /> : <Camera className="w-6 h-6" />}
                </span>
                <span className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-full bg-primary text-white border-2 border-card flex items-center justify-center shadow-md">
                  {avatarBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
                </span>
              </button>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarSelected}
                className="hidden"
              />
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <h1 className="text-xl sm:text-2xl font-display font-extrabold tracking-tight">
                    Bonjour, {user.full_name} !
                  </h1>
                  {user.email_verified !== false && (
                    <span className="inline-flex items-center gap-1 bg-primary/10 text-primary text-xs font-bold px-2.5 py-0.5 rounded-full border border-primary/20">
                      <ShieldCheck className="w-3.5 h-3.5" /> Compte vérifié
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-muted">{user.email}</p>
                <p className="text-xs text-muted flex items-center space-x-1 pt-1">
                  <MapPin className="w-3.5 h-3.5 text-primary" />
                  <span>{user.customer?.city || "Labé"}, Guinée</span>
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 w-full md:w-auto">
              <Link
                href="/boutique"
                className="flex-1 md:flex-none text-center bg-primary text-white hover:bg-primary-hover px-5 py-3 rounded-xl text-xs font-bold shadow-md shadow-primary/20 transition-all flex items-center justify-center space-x-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Parcourir la Boutique</span>
              </Link>
            </div>
          </div>

          {/* Bandeau : adresse e-mail non confirmée */}
          {user.email_verified === false && (
            <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-semibold flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center space-x-3">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  Confirmez votre adresse e-mail via le lien reçu pour accéder à l&apos;historique de vos commandes et demandes.
                </span>
              </div>
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={verifySending}
                className="shrink-0 px-3 py-1.5 rounded-xl bg-amber-500 text-white font-bold disabled:opacity-60"
              >
                {verifySending ? "Envoi..." : "Renvoyer l'e-mail"}
              </button>
            </div>
          )}

          {/* Main Layout: Left Sidebar + Right Content */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 lg:gap-8">
            
            {/* Sidebar Navigation */}
            {/* Mobile : onglets qui défilent à l'horizontale ; ordinateur : menu vertical fixe */}
            <div className="lg:col-span-1 min-w-0">
              <nav ref={tabsRef} aria-label="Mon compte" className="flex lg:flex-col gap-2 lg:gap-1 overflow-x-auto -mx-4 px-4 pb-1 lg:m-0 lg:p-3 lg:pb-3 lg:bg-card lg:border lg:border-border lg:rounded-2xl lg:shadow-sm lg:sticky lg:top-28 [scrollbar-width:none]">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => router.push(`/compte?tab=${item.id}`, { scroll: false })}
                      aria-current={active ? "page" : undefined}
                      className={`shrink-0 lg:w-full flex items-center justify-between gap-2 px-4 py-2.5 lg:py-3 rounded-full lg:rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all text-left border lg:border-0 ${
                        active
                          ? "bg-primary text-white border-primary shadow-md shadow-primary/20"
                          : "bg-card lg:bg-transparent border-border text-foreground/80 hover:bg-primary/10 hover:text-primary"
                      }`}
                    >
                      <div className="flex items-center space-x-2 lg:space-x-3">
                        <Icon className={`w-4 h-4 ${active ? "text-white" : "text-primary"}`} />
                        <span>{item.label}</span>
                      </div>
                      {item.count !== null && item.count > 0 && (
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                          active ? "bg-white text-primary" : "bg-primary/10 text-primary"
                        }`}>
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}

                <hr className="hidden lg:block border-border my-2" />

                <button
                  onClick={logout}
                  className="shrink-0 lg:w-full flex items-center space-x-2 lg:space-x-3 px-4 py-2.5 lg:py-3 rounded-full lg:rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap text-red-500 border border-red-500/30 lg:border-0 hover:bg-red-500/10 transition-colors text-left"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Se déconnecter</span>
                </button>
              </nav>
            </div>

            {/* Right Tab Content */}
            <div id="compte-contenu" className="lg:col-span-3 scroll-mt-28">

              {/* TAB 1: PROFILE */}
              {activeTab === "profile" && (
                <div className="space-y-6">
                  <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm">
                    <h2 className="text-xl font-display font-extrabold mb-1">
                      Informations Personnelles
                    </h2>
                    <p className="text-xs text-muted mb-6">
                      Mettez à jour vos coordonnées et votre photo de profil.
                    </p>

                    <form onSubmit={handleUpdateProfile} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl bg-background border border-border">
                          <span className="w-16 h-16 shrink-0 rounded-2xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center text-2xl font-black overflow-hidden">
                            {user.customer?.avatar_url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={user.customer.avatar_url} alt="Votre photo de profil" className="w-full h-full object-cover" />
                            ) : (
                              user.full_name?.charAt(0).toUpperCase() || "C"
                            )}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-foreground">Photo de profil</p>
                            <p className="text-xs text-muted mt-0.5">JPG, PNG ou WEBP. Elle est recadrée et allégée automatiquement.</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => avatarInputRef.current?.click()}
                              disabled={avatarBusy}
                              className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-primary/20 transition-colors disabled:opacity-60"
                            >
                              {avatarBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                              {user.customer?.avatar_url ? "Changer" : "Ajouter une photo"}
                            </button>
                            {user.customer?.avatar_url && (
                              <button
                                type="button"
                                onClick={handleAvatarRemove}
                                disabled={avatarBusy}
                                aria-label="Retirer la photo de profil"
                                className="p-2.5 rounded-xl border border-border text-muted hover:text-red-500 hover:border-red-500/40 transition-colors disabled:opacity-60"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="space-y-1.5 sm:col-span-2">
                          <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                            Nom & Prénom
                          </label>
                          <input
                            type="text"
                            required
                            value={profileData.full_name}
                            onChange={(e) => setProfileData({ ...profileData, full_name: e.target.value })}
                            className="w-full px-4 py-3 bg-background border border-border rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                            Adresse Email (non modifiable)
                          </label>
                          <input
                            type="email"
                            disabled
                            value={profileData.email}
                            className="w-full px-4 py-3 bg-foreground/5 border border-border rounded-xl text-sm font-medium text-muted cursor-not-allowed"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                            Téléphone
                          </label>
                          <input
                            type="tel"
                            placeholder="+224 6XX XX XX XX"
                            value={profileData.phone}
                            onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                            className="w-full px-4 py-3 bg-background border border-border rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                            Ville / Commune
                          </label>
                          <input
                            type="text"
                            value={profileData.city}
                            onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                            className="w-full px-4 py-3 bg-background border border-border rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
                          />
                        </div>

                        <div className="space-y-1.5 sm:col-span-2">
                          <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                            Adresse de livraison principale
                          </label>
                          <input
                            type="text"
                            placeholder="Avenue / Quartier / Repère..."
                            value={profileData.address}
                            onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                            className="w-full px-4 py-3 bg-background border border-border rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
                          />
                        </div>
                      </div>

                      <div className="pt-4 flex justify-end">
                        <button
                          type="submit"
                          disabled={profileSaving}
                          className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-xl font-bold text-xs shadow-md shadow-primary/20 transition-all flex items-center space-x-2"
                        >
                          {profileSaving ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <span>Enregistrer les modifications</span>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* TAB 1.5: DEMANDES & NOTIFICATIONS */}
              {activeTab === "requests" && (
                <div className="space-y-6">
                  <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                      <div>
                        <h2 className="text-xl font-display font-extrabold flex items-center space-x-2">
                          <span>Mes Demandes & Notifications</span>
                          <span className="bg-primary/10 text-primary text-xs font-bold px-2.5 py-0.5 rounded-full border border-primary/20">
                            {totalRequestsCount}
                          </span>
                        </h2>
                        <p className="text-xs text-muted">
                          Suivez les réponses à vos demandes de devis et à vos messages.
                        </p>
                      </div>
                    </div>

                    {requestsLoading ? (
                      <div className="py-16 text-center">
                        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                        <p className="text-xs text-muted">Chargement de vos demandes...</p>
                      </div>
                    ) : totalRequestsCount === 0 ? (
                      <div className="text-center py-16 bg-background rounded-2xl border border-dashed border-border p-8">
                        <Bell className="w-12 h-12 text-muted mx-auto mb-3 opacity-40" />
                        <h3 className="text-base font-bold text-foreground">Aucune demande envoyée</h3>
                        <p className="text-xs text-muted mt-1 max-w-sm mx-auto">
                          Vous n&apos;avez pas encore effectué de demande de devis ou envoyé de message de contact.
                        </p>
                        <Link
                          href="/contact"
                          className="inline-flex items-center space-x-2 bg-primary text-white px-5 py-2.5 rounded-xl text-xs font-bold mt-4 shadow-md shadow-primary/20"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>Demander un Devis / Nous Contacter</span>
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        
                        {/* QUOTES SECTION */}
                        {myRequests.quotes.length > 0 && (
                          <div className="space-y-4">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-muted flex items-center space-x-2">
                              <FileText className="w-4 h-4 text-primary" />
                              <span>Mes Demandes de Devis ({myRequests.quotes.length})</span>
                            </h3>

                            <div className="space-y-4">
                              {myRequests.quotes.map((q) => {
                                const isTreated = q.status === "traité" || q.status === "completed";
                                return (
                                  <div
                                    key={q.id}
                                    className={`bg-background border rounded-2xl p-5 transition-all shadow-sm space-y-4 ${
                                      isTreated ? "border-emerald-500/40 bg-emerald-500/[0.02]" : "border-border"
                                    }`}
                                  >
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border pb-3 gap-2">
                                      <div>
                                        <span className="text-[11px] text-muted font-bold block">Demande de devis</span>
                                        <p className="text-sm font-extrabold text-foreground tracking-wide">
                                          {q.product_name || "Matériel / Équipement Tech"}
                                        </p>
                                      </div>
                                      <div className="flex items-center space-x-3">
                                        <span className="text-xs text-muted">
                                          Du {new Date(q.created_at).toLocaleDateString("fr-FR")}
                                        </span>
                                        {isTreated ? (
                                          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                                            <CheckCircle className="w-3.5 h-3.5" />
                                            <span>Devis Traité 🟢</span>
                                          </span>
                                        ) : (
                                          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20">
                                            <Clock className="w-3.5 h-3.5" />
                                            <span>En cours de traitement 🟡</span>
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    <div className="space-y-1">
                                      <span className="text-[11px] font-bold text-muted uppercase tracking-wider">Votre message initial :</span>
                                      <p className="text-xs text-foreground bg-card p-3 rounded-xl border border-border italic">
                                        &quot;{q.message || "Demande de prix pour cet équipement."}&quot;
                                      </p>
                                    </div>

                                    {/* Response Notification Banner */}
                                    {isTreated ? (
                                      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 space-y-3">
                                        <div className="flex items-center space-x-2 text-emerald-600 font-bold text-xs">
                                          <Sparkles className="w-4 h-4 text-emerald-500" />
                                          <span>Notre réponse est disponible !</span>
                                        </div>
                                        <p className="text-xs text-foreground/80 leading-relaxed">
                                          Notre équipe a étudié votre demande et vous a fait sa meilleure offre. Écrivez-nous pour finaliser votre commande.
                                        </p>
                                        <div className="pt-1 flex flex-wrap items-center gap-3">
                                          <a
                                            href={whatsappHref(site.whatsapp, `Bonjour Cellou Store, je fais suite à ma demande de devis #${q.id} pour ${q.product_name}.`)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center space-x-2 shadow-sm"
                                          >
                                            <MessageSquare className="w-3.5 h-3.5" />
                                            <span>Valider ma commande sur WhatsApp</span>
                                          </a>
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-3 text-xs text-amber-600 font-medium">
                                        ⏳ Votre demande est actuellement examinée par nos équipes. Vous recevrez une réponse sous 24h.
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* CONTACT MESSAGES SECTION */}
                        {myRequests.contacts.length > 0 && (
                          <div className="space-y-4 pt-4 border-t border-border">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-muted flex items-center space-x-2">
                              <MessageSquare className="w-4 h-4 text-primary" />
                              <span>Mes Messages de Contact ({myRequests.contacts.length})</span>
                            </h3>

                            <div className="space-y-4">
                              {myRequests.contacts.map((c) => (
                                <div
                                  key={c.id}
                                  className={`bg-background border rounded-2xl p-5 transition-all shadow-sm space-y-3 ${
                                    c.is_read ? "border-emerald-500/40 bg-emerald-500/[0.02]" : "border-border"
                                  }`}
                                >
                                  <div className="flex items-center justify-between border-b border-border pb-3">
                                    <div>
                                      <span className="text-[11px] text-muted font-bold block">Sujet</span>
                                      <p className="text-sm font-extrabold text-foreground">{c.subject}</p>
                                    </div>
                                    {c.is_read ? (
                                      <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                                        <CheckCircle className="w-3.5 h-3.5" />
                                        <span>Message Répondu 🟢</span>
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20">
                                        <Clock className="w-3.5 h-3.5" />
                                        <span>En attente 🟡</span>
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-foreground/80 bg-card p-3 rounded-xl border border-border">
                                    {c.message}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: ORDERS */}

              {activeTab === "orders" && (
                <div className="space-y-6">
                  <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                      <div>
                        <h2 className="text-xl font-display font-extrabold">
                          Mes Commandes
                        </h2>
                        <p className="text-xs text-muted">
                          Suivez l&apos;historique et le statut de livraison de vos commandes.
                        </p>
                      </div>

                      {/* Status filters */}
                      <div className="flex items-center space-x-1.5 overflow-x-auto pb-2 sm:pb-0">
                        {[
                          { id: "all", label: "Toutes" },
                          { id: "en_attente", label: "En attente" },
                          { id: "en_preparation", label: "En préparation" },
                          { id: "expediee", label: "Expédiées" },
                          { id: "livree", label: "Livrées" }
                        ].map((f) => (
                          <button
                            key={f.id}
                            onClick={() => setOrderFilter(f.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                              orderFilter === f.id
                                ? "bg-primary text-white shadow-sm"
                                : "bg-foreground/5 text-muted hover:bg-foreground/10"
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {ordersLoading ? (
                      <div className="py-16 text-center">
                        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                        <p className="text-xs text-muted">Chargement de vos commandes...</p>
                      </div>
                    ) : filteredOrders.length === 0 ? (
                      <div className="text-center py-16 bg-background rounded-2xl border border-dashed border-border p-8">
                        <Package className="w-12 h-12 text-muted mx-auto mb-3 opacity-40" />
                        <h3 className="text-base font-bold text-foreground">Aucune commande trouvée</h3>
                        <p className="text-xs text-muted mt-1 max-w-sm mx-auto">
                          Vous n&apos;avez pas encore passé de commande ou aucun achat ne correspond à ce filtre.
                        </p>
                        <Link
                          href="/boutique"
                          className="inline-flex items-center space-x-2 bg-primary text-white px-5 py-2.5 rounded-xl text-xs font-bold mt-4 shadow-md shadow-primary/20"
                        >
                          <ShoppingBag className="w-4 h-4" />
                          <span>Faire mes achats sur la boutique</span>
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {ordersPager.pageItems.map((ord) => (
                          <div
                            key={ord.id}
                            className="bg-background border border-border rounded-2xl p-5 hover:border-primary/40 transition-all shadow-sm space-y-4"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border pb-3 gap-2">
                              <div>
                                <span className="text-xs text-muted font-semibold">Commande N°</span>
                                <p className="text-sm font-extrabold text-foreground tracking-wide">
                                  #{ord.order_number}
                                </p>
                              </div>
                              <div className="flex items-center space-x-3">
                                <span className="text-xs text-muted">
                                  Du {new Date(ord.created_at).toLocaleDateString("fr-FR")}
                                </span>
                                {getStatusBadge(ord.status, ord.status_label)}
                              </div>
                            </div>

                            {/* Order Items summary */}
                            <div className="space-y-2">
                              {ord.items.map((it: any) => (
                                <div key={it.id} className="flex items-center justify-between text-xs py-1">
                                  <span className="font-semibold text-foreground">
                                    {it.quantity}x {it.product_name}
                                  </span>
                                  <span className="font-bold text-primary">
                                    {(it.subtotal || 0).toLocaleString()} GNF
                                  </span>
                                </div>
                              ))}
                            </div>

                            <div className="pt-3 border-t border-border flex items-center justify-between">
                              <div>
                                <span className="text-[11px] text-muted font-bold block">Montant Total</span>
                                <span className="text-base font-black text-primary">
                                  {(ord.total_amount || 0).toLocaleString()} GNF
                                </span>
                              </div>
                              <button
                                onClick={() => setSelectedOrder(ord)}
                                className="px-4 py-2 bg-card border border-border hover:border-primary text-foreground hover:text-primary rounded-xl text-xs font-bold transition-all flex items-center space-x-1"
                              >
                                <span>Détails de la commande</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                        <Pagination
                          page={ordersPager.page}
                          pageCount={ordersPager.pageCount}
                          onPageChange={ordersPager.setPage}
                          scrollTargetId="compte-contenu"
                          total={ordersPager.total}
                          from={ordersPager.from}
                          to={ordersPager.to}
                          itemLabel="commandes"
                          className="!mt-6"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: WISHLIST */}
              {activeTab === "wishlist" && (
                <div className="space-y-6">
                  <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm">
                    <h2 className="text-xl font-display font-extrabold mb-1">
                      Ma Liste de Souhaits
                    </h2>
                    <p className="text-xs text-muted mb-6">
                      Retrouvez tous les produits que vous avez mis en favoris.
                    </p>

                    {wishlist.length === 0 ? (
                      <div className="text-center py-16 bg-background rounded-2xl border border-dashed border-border p-8">
                        <Heart className="w-12 h-12 text-muted mx-auto mb-3 opacity-40" />
                        <h3 className="text-base font-bold text-foreground">Votre liste de souhaits est vide</h3>
                        <p className="text-xs text-muted mt-1 max-w-sm mx-auto">
                          Ajoutez vos smartphones et équipements préférés à vos favoris en cliquant sur l&apos;icône de cœur dans la boutique.
                        </p>
                        <Link
                          href="/boutique"
                          className="inline-flex items-center space-x-2 bg-primary text-white px-5 py-2.5 rounded-xl text-xs font-bold mt-4 shadow-md shadow-primary/20"
                        >
                          <ShoppingBag className="w-4 h-4" />
                          <span>Explorer la Boutique</span>
                        </Link>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {wishlistPager.pageItems.map((item) => {
                          const prod = item.product || {};
                          return (
                            <div
                              key={item.id || item.product_id}
                              className="bg-background border border-border rounded-2xl p-4 flex flex-col justify-between hover:border-primary/40 transition-all shadow-sm"
                            >
                              <div className="relative aspect-video rounded-xl bg-card overflow-hidden mb-3 border border-border">
                                <img
                  loading="lazy"
                  decoding="async"
                                  src={prod.image_url || "/brand/product-placeholder.svg"}
                                  alt={prod.name}
                                  className="w-full h-full object-cover"
                                />
                                <button
                                  onClick={() => toggleWishlist(prod)}
                                  className="absolute top-2 right-2 p-2 rounded-full bg-red-500 text-white shadow-md hover:scale-110 transition-transform"
                                  title="Retirer des favoris"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="space-y-1 mb-3">
                                {prod.brand && (
                                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted">
                                    {prod.brand}
                                  </span>
                                )}
                                <h4 className="text-sm font-bold text-foreground line-clamp-1">
                                  {prod.name || "Produit"}
                                </h4>
                                <p className="text-sm font-black text-primary">
                                  {(prod.price || 0).toLocaleString()} {prod.currency || "GNF"}
                                </p>
                              </div>

                              <button
                                onClick={() => addToCart(prod, null, 1)}
                                className="w-full py-2.5 bg-primary/10 hover:bg-primary text-primary hover:text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2"
                              >
                                <ShoppingBag className="w-3.5 h-3.5" />
                                <span>Ajouter au panier</span>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                    <Pagination
                      page={wishlistPager.page}
                      pageCount={wishlistPager.pageCount}
                      onPageChange={wishlistPager.setPage}
                      scrollTargetId="compte-contenu"
                      total={wishlistPager.total}
                      from={wishlistPager.from}
                      to={wishlistPager.to}
                      className="!mt-6"
                    />
                  </div>
                </div>
              )}

              {/* TAB 4: ADDRESSES */}
              {activeTab === "addresses" && (
                <div className="space-y-6">
                  <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h2 className="text-xl font-display font-extrabold">
                          Mes Adresses de Livraison
                        </h2>
                        <p className="text-xs text-muted">
                          Gérez vos adresses enregistrées pour accélérer vos commandes.
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setEditingAddress(null);
                          setAddressForm({
                            title: "Domicile",
                            full_name: user.full_name || "",
                            phone: user.customer?.phone || "",
                            address: "",
                            city: "Labé",
                            is_default: addresses.length === 0
                          });
                          setShowAddressModal(true);
                        }}
                        className="bg-primary hover:bg-primary-hover text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-primary/20 transition-all flex items-center space-x-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Ajouter une adresse</span>
                      </button>
                    </div>

                    {addressesLoading ? (
                      <div className="py-16 text-center">
                        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                        <p className="text-xs text-muted">Chargement des adresses...</p>
                      </div>
                    ) : addresses.length === 0 ? (
                      <div className="text-center py-16 bg-background rounded-2xl border border-dashed border-border p-8">
                        <MapPin className="w-12 h-12 text-muted mx-auto mb-3 opacity-40" />
                        <h3 className="text-base font-bold text-foreground">Aucune adresse enregistrée</h3>
                        <p className="text-xs text-muted mt-1 max-w-sm mx-auto">
                          Ajoutez une adresse de livraison pour simplifier la validation de vos futurs paniers.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {addresses.map((addr) => (
                          <div
                            key={addr.id}
                            className={`bg-background border rounded-2xl p-5 relative flex flex-col justify-between transition-all ${
                              addr.is_default ? "border-primary shadow-md shadow-primary/5" : "border-border hover:border-primary/40"
                            }`}
                          >
                            <div className="space-y-2 mb-4">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-black uppercase tracking-wider text-primary">
                                  {addr.title || "Adresse"}
                                </span>
                                {addr.is_default && (
                                  <span className="text-[10px] bg-primary text-white px-2.5 py-0.5 rounded-full font-bold">
                                    Par défaut
                                  </span>
                                )}
                              </div>
                              <h4 className="text-sm font-bold text-foreground">{addr.full_name}</h4>
                              <p className="text-xs text-muted">{addr.phone}</p>
                              <p className="text-xs text-foreground font-medium pt-1">
                                {addr.address}, {addr.city}
                              </p>
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t border-border text-xs">
                              {!addr.is_default && (
                                <button
                                  onClick={() => handleSetDefaultAddress(addr.id)}
                                  className="text-primary font-bold hover:underline"
                                >
                                  Définir par défaut
                                </button>
                              )}
                              <div className="flex items-center space-x-2 ml-auto">
                                <button
                                  onClick={() => {
                                    setEditingAddress(addr);
                                    setAddressForm({
                                      title: addr.title,
                                      full_name: addr.full_name,
                                      phone: addr.phone,
                                      address: addr.address,
                                      city: addr.city,
                                      is_default: addr.is_default
                                    });
                                    setShowAddressModal(true);
                                  }}
                                  className="p-1.5 text-muted hover:text-primary transition-colors"
                                  title="Modifier"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteAddress(addr.id)}
                                  className="p-1.5 text-muted hover:text-red-500 transition-colors"
                                  title="Supprimer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 5: SETTINGS */}
              {activeTab === "settings" && (
                <div className="space-y-6">
                  <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm">
                    <h2 className="text-xl font-display font-extrabold mb-1">
                      Sécurité & Mot de Passe
                    </h2>
                    <p className="text-xs text-muted mb-6">
                      Modifiez votre mot de passe pour protéger votre compte.
                    </p>

                    {pwdError && (
                      <div role="alert" className="p-4 rounded-xl mb-6 text-xs font-semibold flex items-center space-x-2 bg-red-500/10 text-red-500 border border-red-500/20">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{pwdError}</span>
                      </div>
                    )}

                    <form onSubmit={handleChangePassword} className="space-y-4 max-w-lg">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                          Mot de passe actuel
                        </label>
                        <PasswordInput
                          autoComplete="current-password"
                          required
                          placeholder="••••••••"
                          value={pwdData.current_password}
                          onChange={(e) => { setPwdData({ ...pwdData, current_password: e.target.value }); setPwdError(null); }}
                          className="w-full pl-4 py-3 bg-background border border-border rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                          Nouveau mot de passe
                        </label>
                        <PasswordInput
                          autoComplete="new-password"
                          required
                          placeholder="••••••••"
                          value={pwdData.new_password}
                          onChange={(e) => { setPwdData({ ...pwdData, new_password: e.target.value }); setPwdError(null); }}
                          className="w-full pl-4 py-3 bg-background border border-border rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                          Confirmer le nouveau mot de passe
                        </label>
                        <PasswordInput
                          autoComplete="new-password"
                          required
                          placeholder="••••••••"
                          value={pwdData.confirm_password}
                          onChange={(e) => { setPwdData({ ...pwdData, confirm_password: e.target.value }); setPwdError(null); }}
                          className="w-full pl-4 py-3 bg-background border border-border rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
                        />
                      </div>

                      <div className="pt-4">
                        <button
                          type="submit"
                          disabled={pwdSaving}
                          className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-xl font-bold text-xs shadow-md shadow-primary/20 transition-all flex items-center space-x-2"
                        >
                          {pwdSaving ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <span>Changer le mot de passe</span>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </main>

      {/* Address Edit Modal */}
      {showAddressModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-display font-extrabold text-foreground mb-4">
              {editingAddress ? "Modifier l'adresse" : "Nouvelle adresse de livraison"}
            </h3>

            <form onSubmit={handleSaveAddress} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
                  Intitulé (ex: Domicile, Bureau, Famille)
                </label>
                <input
                  type="text"
                  required
                  value={addressForm.title}
                  onChange={(e) => setAddressForm({ ...addressForm, title: e.target.value })}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
                  Nom du destinataire
                </label>
                <input
                  type="text"
                  required
                  value={addressForm.full_name}
                  onChange={(e) => setAddressForm({ ...addressForm, full_name: e.target.value })}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
                  Téléphone du destinataire
                </label>
                <input
                  type="tel"
                  required
                  value={addressForm.phone}
                  onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
                  Ville / Commune
                </label>
                <input
                  type="text"
                  required
                  value={addressForm.city}
                  onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
                  Adresse détaillée / Repères
                </label>
                <input
                  type="text"
                  required
                  value={addressForm.address}
                  onChange={(e) => setAddressForm({ ...addressForm, address: e.target.value })}
                  className="w-full px-4 py-3 bg-background border border-border rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
                />
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="is_default_check"
                  checked={addressForm.is_default}
                  onChange={(e) => setAddressForm({ ...addressForm, is_default: e.target.checked })}
                  className="w-4 h-4 rounded text-primary focus:ring-primary border-border"
                />
                <label htmlFor="is_default_check" className="text-xs font-bold text-foreground">
                  Définir comme adresse principale par défaut
                </label>
              </div>

              <div className="pt-4 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddressModal(false)}
                  className="px-4 py-2.5 border border-border rounded-xl text-xs font-bold hover:bg-foreground/5"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary-hover text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-primary/20"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4 mb-4">
              <div>
                <h3 className="text-lg font-display font-extrabold text-foreground">
                  Commande #{selectedOrder.order_number}
                </h3>
                <p className="text-xs text-muted">
                  Du {new Date(selectedOrder.created_at).toLocaleDateString("fr-FR")} à {new Date(selectedOrder.created_at).toLocaleTimeString("fr-FR")}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 rounded-full hover:bg-foreground/10 text-muted hover:text-foreground"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="bg-background rounded-2xl p-4 border border-border space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted">Statut de la commande:</span>
                  {getStatusBadge(selectedOrder.status, selectedOrder.status_label)}
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Mode de paiement:</span>
                  <span className="font-bold text-foreground capitalize">{selectedOrder.payment_method || "Espèces à la livraison"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Statut du paiement:</span>
                  <span className="font-bold text-foreground capitalize">{selectedOrder.payment_status || "Non payé"}</span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-foreground uppercase tracking-wider mb-2">Adresse de livraison</h4>
                <p className="bg-background rounded-xl p-3 border border-border text-muted">
                  {selectedOrder.shipping_address || "Non spécifiée"}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-foreground uppercase tracking-wider mb-2">Articles commandés</h4>
                <div className="bg-background rounded-xl border border-border divide-y divide-border">
                  {selectedOrder.items.map((it: any) => (
                    <div key={it.id} className="p-3 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-foreground">{it.product_name}</p>
                        <p className="text-muted text-[11px]">{it.quantity} x {it.unit_price?.toLocaleString()} GNF</p>
                      </div>
                      <span className="font-bold text-primary">{it.subtotal?.toLocaleString()} GNF</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-sm border-t border-border">
                <span className="font-extrabold text-foreground">Total de la commande:</span>
                <span className="font-black text-primary text-base">{(selectedOrder.total_amount || 0).toLocaleString()} GNF</span>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedOrder(null)}
                className="bg-primary text-white px-5 py-2.5 rounded-xl text-xs font-bold"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
      <WhatsAppButton />
    </>
  );
}

export default function ComptePage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center text-foreground font-bold">Chargement...</div>}>
      <CompteContent />
    </React.Suspense>
  );
}

