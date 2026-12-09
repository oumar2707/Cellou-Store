"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  User,
  MapPin,
  CreditCard,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShoppingBag,
  AlertCircle,
  Phone,
  Mail,
  Send
} from "lucide-react";

import Header from "../../components/Header";
import Footer from "../../components/Footer";
import WhatsAppButton from "../../components/WhatsAppButton";
import { useAuth, API_BASE } from "../../components/AuthContext";
import { useCart } from "../../components/CartContext";
import { apiErrorMessage } from "../../utils/errors";
import { useSiteSettings } from "../../components/SiteSettingsContext";
import { STORE, whatsappHref } from "../../utils/site";
import { useI18n, fmt } from "../../components/LanguageContext";

export default function CommanderPage() {
  const { user, token } = useAuth();
  const { cart, finalAmount, clearCart, coupon } = useCart();
  const site = useSiteSettings();
  const { t } = useI18n();

  const [step, setStep] = useState<number>(1);

  // Formulaire
  const [customerInfo, setCustomerInfo] = useState({
    full_name: "",
    email: "",
    phone: "",
  });

  const [shippingAddress, setShippingAddress] = useState({
    title: t.checkout.defaultAddressTitle,
    address: "",
    city: STORE.city as string,
    additional_info: ""
  });

  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<string>("especes");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<any | null>(null);

  // Coordonnées préremplies si le client est connecté
  useEffect(() => {
    if (user) {
      setCustomerInfo({
        full_name: user.full_name || "",
        email: user.email || "",
        phone: user.customer?.phone || ""
      });
      if (user.customer?.address) {
        setShippingAddress({
          title: t.checkout.accountAddressTitle,
          address: user.customer.address,
          city: user.customer.city || STORE.city,
          additional_info: ""
        });
      }
    }
  }, [user]);

  // Adresses enregistrées du client connecté
  const fetchAddresses = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/account/addresses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSavedAddresses(data);
        const defaultAddr = data.find((a: any) => a.is_default);
        if (defaultAddr) {
          setSelectedAddressId(defaultAddr.id);
          setShippingAddress({
            title: defaultAddr.title,
            address: defaultAddr.address,
            city: defaultAddr.city,
            additional_info: ""
          });
        }
      }
    } catch (e) {
      console.error("Error fetching customer addresses", e);
    }
  }, [token]);

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);


  // Validation de la commande
  const handleFinalizeOrder = async () => {
    setLoading(true);
    setError(null);

    // Seuls produit, variante et quantité sont envoyés : le serveur recalcule les prix
    const formattedItems = cart.map((item) => ({
      product_id: item.product_id,
      variant_id: item.variant_id || null,
      quantity: item.quantity
    }));

    const fullShippingString = `${shippingAddress.address}, ${shippingAddress.city}${shippingAddress.additional_info ? ` (${shippingAddress.additional_info})` : ""}`;

    const orderPayload = {
      customer_name: customerInfo.full_name,
      customer_email: customerInfo.email,
      customer_phone: customerInfo.phone,
      shipping_address: fullShippingString,
      payment_method: paymentMethod,
      coupon_code: coupon?.code || null,
      items: formattedItems
    };

    try {
      const headers: any = { "Content-Type": "application/json" };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch(`${API_BASE}/orders/`, {
        method: "POST",
        headers,
        body: JSON.stringify(orderPayload)
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(apiErrorMessage(errData.detail, t.checkout.orderError));
      }

      const orderData = await res.json();
      setCompletedOrder(orderData);
      clearCart();
      setStep(4);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0 && step !== 4) {
    return (
      <>
        <Header />
        <main className="flex-grow pt-28 pb-20 bg-background text-foreground flex items-center justify-center min-h-[85vh]">
          <div className="max-w-md w-full mx-auto px-4 text-center space-y-4">
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-foreground">{t.cart.empty}</h2>
            <p className="text-xs text-muted">
              {t.checkout.emptyText}
            </p>
            <Link
              href="/boutique"
              className="inline-flex items-center space-x-2 bg-primary text-white px-6 py-3 rounded-xl text-xs font-bold shadow-md shadow-primary/20"
            >
              <span>{t.checkout.goToShop}</span>
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const stepsList = [
    { num: 1, label: t.checkout.steps[0], icon: User },
    { num: 2, label: t.checkout.steps[1], icon: MapPin },
    { num: 3, label: t.checkout.steps[2], icon: CreditCard },
    { num: 4, label: t.checkout.steps[3], icon: CheckCircle2 }
  ];

  return (
    <>
      <Header />
      <main className="flex-grow pt-28 pb-20 bg-background text-foreground min-h-[85vh]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Stepper Header */}
          <div className="mb-10">
            <div className="flex items-center justify-between max-w-2xl mx-auto relative">
              <div className="absolute top-1/2 inset-x-0 h-0.5 bg-border -translate-y-1/2 z-0" />
              {stepsList.map((st) => {
                const Icon = st.icon;
                const isCurrent = step === st.num;
                const isDone = step > st.num;
                return (
                  <div key={st.num} className="relative z-10 flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                        isDone
                          ? "bg-emerald-500 text-white shadow-md"
                          : isCurrent
                          ? "bg-primary text-white ring-4 ring-primary/20 shadow-lg"
                          : "bg-card border border-border text-muted"
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-4 h-4" />}
                    </div>
                    <span className={`text-[11px] font-bold mt-2 hidden sm:block ${
                      isCurrent ? "text-primary" : isDone ? "text-emerald-500" : "text-muted"
                    }`}>
                      {st.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-semibold flex items-center space-x-3 max-w-2xl mx-auto">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: INFORMATIONS CLIENT */}
          {step === 1 && (
            <div className="max-w-2xl mx-auto bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <div>
                <h2 className="text-xl font-display font-extrabold text-foreground">
                  {t.checkout.step1Title}
                </h2>
                <p className="text-xs text-muted">
                  {t.checkout.step1Text}
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                    {t.checkout.fullName}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute start-3.5 top-3.5 text-muted" />
                    <input
                      type="text"
                      required
                      placeholder={t.checkout.namePlaceholder}
                      value={customerInfo.full_name}
                      onChange={(e) => setCustomerInfo({ ...customerInfo, full_name: e.target.value })}
                      className="w-full ps-10 pe-4 py-3 bg-background border border-border rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                      {t.checkout.email}
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute start-3.5 top-3.5 text-muted" />
                      <input
                        type="email"
                        required
                        placeholder={t.checkout.emailPlaceholder}
                        value={customerInfo.email}
                        onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                        className="w-full ps-10 pe-4 py-3 bg-background border border-border rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                      {t.checkout.phone}
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 absolute start-3.5 top-3.5 text-muted" />
                      <input
                        type="tel"
                        required
                        placeholder="+224 6XX XX XX XX"
                        value={customerInfo.phone}
                        onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                        className="w-full ps-10 pe-4 py-3 bg-background border border-border rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <Link
                  href="/panier"
                  className="inline-flex items-center space-x-1.5 text-xs font-bold text-muted hover:text-primary"
                >
                  <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                  <span>{t.checkout.backToCart}</span>
                </Link>

                <button
                  onClick={() => {
                    if (!customerInfo.full_name || !customerInfo.email || !customerInfo.phone) {
                      setError(t.checkout.requiredFields);
                      return;
                    }
                    setError(null);
                    setStep(2);
                  }}
                  className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-xl text-xs font-bold shadow-md shadow-primary/20 flex items-center space-x-2"
                >
                  <span>{t.checkout.toAddress}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: ADRESSE DE LIVRAISON */}
          {step === 2 && (
            <div className="max-w-2xl mx-auto bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <div>
                <h2 className="text-xl font-display font-extrabold text-foreground">
                  {t.checkout.step2Title}
                </h2>
                <p className="text-xs text-muted">
                  {fmt(t.checkout.step2Text, { city: STORE.city })}
                </p>
              </div>

              {savedAddresses.length > 0 && (
                <div className="space-y-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                    {t.checkout.selectSaved}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {savedAddresses.map((addr) => (
                      <div
                        key={addr.id}
                        onClick={() => {
                          setSelectedAddressId(addr.id);
                          setShippingAddress({
                            title: addr.title,
                            address: addr.address,
                            city: addr.city,
                            additional_info: ""
                          });
                        }}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                          selectedAddressId === addr.id
                            ? "border-primary bg-primary/5 shadow-sm"
                            : "border-border bg-background hover:border-primary/40"
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <span className="text-xs font-bold text-primary">{addr.title}</span>
                          {selectedAddressId === addr.id && (
                            <CheckCircle2 className="w-4 h-4 text-primary" />
                          )}
                        </div>
                        <p className="text-xs font-bold text-foreground mt-1">{addr.full_name}</p>
                        <p className="text-[11px] text-muted">{addr.address}, {addr.city}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                      {t.checkout.city}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={t.checkout.cityPlaceholder}
                      value={shippingAddress.city}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                      className="w-full px-4 py-3 bg-background border border-border rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                      {t.checkout.address}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={t.checkout.addressPlaceholder}
                      value={shippingAddress.address}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, address: e.target.value })}
                      className="w-full px-4 py-3 bg-background border border-border rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                    {t.checkout.instructions}
                  </label>
                  <input
                    type="text"
                    placeholder={t.checkout.instructionsPlaceholder}
                    value={shippingAddress.additional_info}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, additional_info: e.target.value })}
                    className="w-full px-4 py-3 bg-background border border-border rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  onClick={() => setStep(1)}
                  className="inline-flex items-center space-x-1.5 text-xs font-bold text-muted hover:text-primary"
                >
                  <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                  <span>{t.common.previous}</span>
                </button>

                <button
                  onClick={() => {
                    if (!shippingAddress.address || !shippingAddress.city) {
                      setError(t.checkout.addressRequired);
                      return;
                    }
                    setError(null);
                    setStep(3);
                  }}
                  className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-xl text-xs font-bold shadow-md shadow-primary/20 flex items-center space-x-2"
                >
                  <span>{t.checkout.toPayment}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: MODE DE PAIEMENT */}
          {step === 3 && (
            <div className="max-w-2xl mx-auto bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <div>
                <h2 className="text-xl font-display font-extrabold text-foreground">
                  {t.checkout.step3Title}
                </h2>
                <p className="text-xs text-muted">
                  {t.checkout.step3Text}
                </p>
              </div>

              <div className="space-y-3" role="radiogroup" aria-label={t.checkout.paymentMethod}>
                {[
                  {
                    id: "especes",
                    title: t.checkout.cashTitle,
                    desc: t.checkout.cashDesc
                  },
                  {
                    id: "orange_money",
                    title: t.checkout.mobileTitle,
                    desc: fmt(t.checkout.mobileDesc, { phone: site.phone })
                  },
                  {
                    id: "virement",
                    title: t.checkout.transferTitle,
                    desc: t.checkout.transferDesc
                  }
                ].map((pay) => (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={paymentMethod === pay.id}
                    key={pay.id}
                    onClick={() => setPaymentMethod(pay.id)}
                    className={`w-full text-start p-4 rounded-2xl border cursor-pointer transition-all flex items-start space-x-4 ${
                      paymentMethod === pay.id
                        ? "border-primary bg-primary/5 shadow-sm"
                        : "border-border bg-background hover:border-primary/40"
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 ${
                      paymentMethod === pay.id ? "border-primary bg-primary" : "border-muted"
                    }`}>
                      {paymentMethod === pay.id && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                    <div>
                      <span className="block text-sm font-bold text-foreground">{pay.title}</span>
                      <span className="block text-xs text-muted mt-0.5">{pay.desc}</span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Order Summary Recap */}
              <div className="bg-background rounded-2xl p-4 border border-border space-y-2 text-xs">
                <div className="flex justify-between text-muted">
                  <span>{t.checkout.customer}</span>
                  <span className="font-bold text-foreground">{customerInfo.full_name} ({customerInfo.phone})</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>{t.checkout.delivery}</span>
                  <span className="font-bold text-foreground">{shippingAddress.address}, {shippingAddress.city}</span>
                </div>
                <div className="border-t border-border pt-2 flex justify-between items-center text-sm">
                  <span className="font-bold text-foreground">{t.checkout.totalToPay}</span>
                  <span className="font-black text-primary text-base">{finalAmount.toLocaleString()} GNF</span>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  onClick={() => setStep(2)}
                  className="inline-flex items-center space-x-1.5 text-xs font-bold text-muted hover:text-primary"
                >
                  <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                  <span>{t.common.previous}</span>
                </button>

                <button
                  onClick={handleFinalizeOrder}
                  disabled={loading}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-lg shadow-emerald-600/20 flex items-center space-x-2 transform active:scale-98 disabled:opacity-50"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>{t.checkout.confirmOrder}</span>
                      <CheckCircle2 className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: CONFIRMATION & RECEIPT */}
          {step === 4 && completedOrder && (
            <div className="max-w-2xl mx-auto bg-card border border-border rounded-3xl p-8 shadow-xl text-center space-y-6">
              <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-2">
                <span className="bg-emerald-500/10 text-emerald-500 text-xs font-extrabold px-3 py-1 rounded-full border border-emerald-500/20">
                  {t.checkout.success}
                </span>
                <h2 className="text-2xl sm:text-3xl font-display font-black tracking-tight">
                  {t.checkout.thanks}
                </h2>
                <p className="text-xs text-muted max-w-md mx-auto">
                  {t.checkout.sentBefore} <strong className="text-foreground">#{completedOrder.order_number}</strong> {fmt(t.checkout.sentAfter, { store: STORE.name })}
                </p>
              </div>

              <div className="bg-background rounded-2xl p-5 border border-border text-start text-xs space-y-3">
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="text-muted">{t.checkout.orderNumber}</span>
                  <span className="font-extrabold text-foreground">#{completedOrder.order_number}</span>
                </div>
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="text-muted">{t.checkout.customerName}</span>
                  <span className="font-bold text-foreground">{completedOrder.shipping_address ? customerInfo.full_name : t.checkout.customerFallback}</span>
                </div>
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="text-muted">{t.checkout.shippingAddress}</span>
                  <span className="font-bold text-foreground">{completedOrder.shipping_address}</span>
                </div>
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="text-muted">{t.checkout.payment}</span>
                  <span className="font-bold text-foreground">
                    {({ especes: t.checkout.cash, orange_money: t.checkout.mobileTitle, virement: t.checkout.transferTitle } as Record<string, string>)[completedOrder.payment_method] || completedOrder.payment_method}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm pt-1">
                  <span className="font-extrabold text-foreground">{t.checkout.total}</span>
                  <span className="font-black text-primary text-base">{(completedOrder.total_amount || 0).toLocaleString()} GNF</span>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href={whatsappHref(
                    site.whatsapp,
                    fmt(t.whatsapp.confirmOrderMessage, { store: STORE.name, number: completedOrder.order_number, amount: (completedOrder.total_amount || 0).toLocaleString("fr-FR") })
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3.5 rounded-xl font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center justify-center space-x-2"
                >
                  <Send className="w-4 h-4 rtl:-scale-x-100" />
                  <span>{t.checkout.confirmWhatsapp}</span>
                </a>

                <Link
                  href={user ? "/compte?tab=orders" : "/boutique"}
                  className="w-full sm:w-auto bg-primary hover:bg-primary-hover text-white px-6 py-3.5 rounded-xl font-bold text-xs shadow-md shadow-primary/20 flex items-center justify-center space-x-2"
                >
                  <span>{user ? t.checkout.trackOrder : t.checkout.continueShopping}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}

        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
