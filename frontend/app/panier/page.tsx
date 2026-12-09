"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingBag, Trash2, Plus, Minus, ArrowRight, ArrowLeft,
  Tag, ShieldCheck, Truck, AlertCircle
} from "lucide-react";

import Header from "../../components/Header";
import Footer from "../../components/Footer";
import WhatsAppButton from "../../components/WhatsAppButton";
import { useCart } from "../../components/CartContext";
import { useToast } from "../../components/ToastContext";
import { useI18n, fmt } from "../../components/LanguageContext";

export default function PanierPage() {
  const {
    cart,
    totalAmount,
    discountAmount,
    finalAmount,
    coupon,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon
  } = useCart();

  const router = useRouter();
  const [couponCode, setCouponCode] = useState("");
  const toast = useToast();
  const { t } = useI18n();
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError(null);

    const res = await applyCoupon(couponCode);
    if (res.success) {
      setCouponCode("");
      toast.success(t.cart.couponAppliedTitle, res.message);
    } else {
      setCouponError(res.message);
    }
    setCouponLoading(false);
  };

  return (
    <>
      <Header />
      <main className="flex-grow pt-28 pb-20 bg-background text-foreground min-h-[85vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight">
                {t.cart.title}
              </h1>
              <p className="text-xs text-muted">
                {cart.length > 0 ? fmt(t.cart.itemsSelected, { n: cart.length }) : t.cart.currentlyEmpty}
              </p>
            </div>
          </div>

          {cart.length === 0 ? (
            <div className="bg-card border border-border rounded-3xl p-12 text-center max-w-lg mx-auto shadow-sm space-y-4">
              <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-2">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-foreground">{t.cart.empty}</h2>
              <p className="text-xs text-muted max-w-sm mx-auto">
                {t.cart.emptyText}
              </p>
              <Link
                href="/boutique"
                className="inline-flex items-center space-x-2 bg-primary hover:bg-primary-hover text-white px-6 py-3.5 rounded-xl font-bold text-xs shadow-md shadow-primary/20 transition-all mt-2"
              >
                <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                <span>{t.cart.discoverShop}</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Colonne gauche : articles */}
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-card border border-border rounded-3xl p-6 shadow-sm">
                  <div className="flex items-center justify-between border-b border-border pb-4 mb-4">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-muted">
                      {t.cart.itemsInOrder}
                    </span>
                    <button
                      onClick={clearCart}
                      className="text-xs text-red-500 hover:underline font-semibold flex items-center space-x-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t.cart.clear}</span>
                    </button>
                  </div>

                  <div className="divide-y divide-border">
                    {cart.map((item) => {
                      const prod = item.product;
                      const varnt = item.variant;
                      return (
                        <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-center space-x-4">
                            <div className="w-20 h-20 rounded-2xl bg-background border border-border overflow-hidden shrink-0">
                              <img
                                src={prod.image_url || "/brand/product-placeholder.svg"}
                                alt={prod.name}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover"
                              />
                            </div>

                            <div className="space-y-1">
                              {prod.brand && (
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted">
                                  {prod.brand}
                                </span>
                              )}
                              <h3 className="text-sm font-bold text-foreground line-clamp-1">{prod.name}</h3>
                              {varnt && (
                                <p className="text-xs text-primary font-semibold">{fmt(t.cart.variant, { name: varnt.name })}</p>
                              )}
                              <p className="text-sm font-black text-primary sm:hidden">
                                {(prod.price * item.quantity).toLocaleString("fr-FR")} GNF
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end space-x-6">
                            {/* Quantity Controls */}
                            <div className="flex items-center space-x-2 bg-background border border-border rounded-xl p-1">
                              <button
                                type="button"
                                aria-label={fmt(t.cart.decrease, { name: prod.name })}
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="p-1 rounded-lg hover:bg-foreground/10 text-muted hover:text-foreground"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 text-center text-xs font-bold text-foreground" aria-live="polite">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={fmt(t.cart.increase, { name: prod.name })}
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="p-1 rounded-lg hover:bg-foreground/10 text-muted hover:text-foreground"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Sous-total et suppression */}
                            <div className="text-end min-w-[90px]">
                              <p className="text-sm font-black text-primary">
                                {(prod.price * item.quantity).toLocaleString("fr-FR")} GNF
                              </p>
                              <p className="text-[10px] text-muted font-medium">
                                {fmt(t.cart.perUnit, { price: prod.price.toLocaleString("fr-FR") })}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeFromCart(item.id)}
                              className="p-2 text-muted hover:text-red-500 transition-colors"
                              aria-label={fmt(t.cart.remove, { name: prod.name })}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <Link
                    href="/boutique"
                    className="inline-flex items-center space-x-2 text-xs font-bold text-muted hover:text-primary transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                    <span>{t.cart.continueShopping}</span>
                  </Link>
                </div>
              </div>

              {/* Right Column: Coupon & Total Summary */}
              <div className="space-y-6">
                
                {/* Coupon Code Block */}
                <div className="bg-card border border-border rounded-3xl p-6 shadow-sm space-y-3">
                  <div className="flex items-center space-x-2 text-xs font-bold text-foreground uppercase tracking-wider">
                    <Tag className="w-4 h-4 text-primary" />
                    <span>{t.cart.couponTitle}</span>
                  </div>

                  {coupon ? (
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-between">
                      <div>
                        <span className="text-xs font-extrabold text-emerald-500">Coupon {coupon.code}</span>
                        <p className="text-[10px] text-muted">
                          {coupon.discount_type === "percent" ? fmt(t.cart.couponDiscount, { n: coupon.discount_value }) : `-${coupon.discount_value.toLocaleString("fr-FR")} GNF`}
                        </p>
                      </div>
                      <button
                        onClick={removeCoupon}
                        className="text-xs text-red-500 font-bold hover:underline"
                      >
                        {t.cart.removeCoupon}
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="space-y-2">
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          placeholder={t.cart.couponPlaceholder}
                          aria-label={t.cart.couponPlaceholder}
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          className="flex-1 px-3.5 py-2.5 bg-background border border-border rounded-xl text-xs font-bold focus:ring-2 focus:ring-primary outline-none uppercase"
                        />
                        <button
                          type="submit"
                          disabled={couponLoading}
                          className="bg-primary text-white px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-primary-hover transition-colors"
                        >
                          {t.cart.apply}
                        </button>
                      </div>

                      {couponError && (
                        <p role="alert" className="text-[11px] font-semibold flex items-center space-x-1 text-red-500">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>{couponError}</span>
                        </p>
                      )}
                    </form>
                  )}
                </div>

                {/* Summary Card */}
                <div className="bg-card border border-border rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="text-base font-display font-extrabold border-b border-border pb-3">
                    {t.cart.summary}
                  </h3>

                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between text-muted font-medium">
                      <span>{t.cart.subtotal}</span>
                      <span className="font-bold text-foreground">{totalAmount.toLocaleString("fr-FR")} GNF</span>
                    </div>

                    {discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-500 font-bold">
                        <span>{t.cart.discount}</span>
                        <span>-{discountAmount.toLocaleString("fr-FR")} GNF</span>
                      </div>
                    )}

                    <div className="flex justify-between text-muted font-medium">
                      <span>{t.cart.pickup}</span>
                      <span className="text-primary font-bold">{t.cart.free}</span>
                    </div>

                    <div className="border-t border-border pt-3 flex justify-between items-center text-sm">
                      <span className="font-extrabold text-foreground">{t.cart.total}</span>
                      <span className="font-black text-xl text-primary">{finalAmount.toLocaleString("fr-FR")} GNF</span>
                    </div>
                  </div>

                  <button
                    onClick={() => router.push("/commander")}
                    className="w-full bg-primary hover:bg-primary-hover text-white py-4 rounded-xl font-bold text-sm shadow-lg shadow-primary/20 transition-all flex items-center justify-center space-x-2 transform active:scale-98"
                  >
                    <span>{t.cart.checkout}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </button>

                  <div className="pt-2 grid grid-cols-2 gap-2 text-[10px] text-muted font-medium text-center">
                    <div className="p-2 rounded-xl bg-background border border-border flex items-center justify-center space-x-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                      <span>{t.cart.securePayment}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-background border border-border flex items-center justify-center space-x-1">
                      <Truck className="w-3.5 h-3.5 text-primary" />
                      <span>{t.cart.fastDelivery}</span>
                    </div>
                  </div>
                </div>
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
