"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth, API_BASE } from "./AuthContext";
import { ShoppingCart, Check, X, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";

export type CartItemType = {
  id: number | string;
  product_id: number;
  variant_id?: number | null;
  quantity: number;
  product: {
    id: number;
    name: string;
    slug: string;
    price: number;
    currency: string;
    brand?: string;
    image_url?: string;
  };
  variant?: {
    id: number;
    name: string;
    sku?: string;
  } | null;
};

export type CouponType = {
  code: string;
  discount_type: "fixed" | "percent";
  discount_value: number;
  min_order_amount?: number;
};

export type ToastNotification = {
  id: number;
  title: string;
  productName: string;
  image?: string;
  price?: number;
};

type CartContextType = {
  cart: CartItemType[];
  cartCount: number;
  totalAmount: number;
  discountAmount: number;
  finalAmount: number;
  coupon: CouponType | null;
  toast: ToastNotification | null;
  setToast: (toast: ToastNotification | null) => void;
  addToCart: (product: any, variant?: any, quantity?: number) => Promise<void>;
  updateQuantity: (itemId: number | string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: number | string) => Promise<void>;
  clearCart: () => Promise<void>;
  applyCoupon: (code: string) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => void;
};

const CartContext = createContext<CartContextType>({
  cart: [],
  cartCount: 0,
  totalAmount: 0,
  discountAmount: 0,
  finalAmount: 0,
  coupon: null,
  toast: null,
  setToast: () => {},
  addToCart: async () => {},
  updateQuantity: async () => {},
  removeFromCart: async () => {},
  clearCart: async () => {},
  applyCoupon: async () => ({ success: false, message: "" }),
  removeCoupon: () => {},
});

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { token, user } = useAuth();
  const [cart, setCart] = useState<CartItemType[]>([]);
  const [coupon, setCoupon] = useState<CouponType | null>(null);
  const [toast, setToast] = useState<ToastNotification | null>(null);

  // Auto hide toast after 4 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Sync with API when user logged in, or read localStorage
  const loadCart = useCallback(async () => {
    if (token) {
      try {
        const res = await fetch(`${API_BASE}/account/cart`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setCart(data);
          return;
        }
      } catch (e) {
        console.warn("API serveur temporairement inaccessible, chargement du panier local.");
      }
    }

    // Fallback to local storage
    try {
      const saved = localStorage.getItem("cellou_cart");
      if (saved) {
        setCart(JSON.parse(saved));
      }
    } catch {
      setCart([]);
    }
  }, [token]);

  useEffect(() => {
    loadCart();
  }, [loadCart, user]);

  const saveLocalCart = (newCart: CartItemType[]) => {
    setCart(newCart);
    try {
      localStorage.setItem("cellou_cart", JSON.stringify(newCart));
    } catch (e) {
      console.error("Erreur de sauvegarde locale du panier", e);
    }
  };

  const addToCart = async (product: any, variant?: any, quantity: number = 1) => {
    if (!product || product.id === undefined || product.id === null) {
      console.error("Produit invalide passé à addToCart:", product);
      return;
    }

    const numericProductId = Number(product.id);
    const variantId = variant?.id ? Number(variant.id) : null;
    const imageUrl = product.images?.[0]?.url || product.image_url || "/brand/product-placeholder.svg";
    const unitPrice = (product.price || 0) + (variant ? (variant.price_modifier || 0) : 0);


    // 1. Instant local cart state update
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) => item.product_id === numericProductId && item.variant_id === variantId
      );

      let updated = [...prevCart];
      if (existingIndex > -1) {
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity
        };
      } else {
        updated.push({
          id: `cart_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          product_id: numericProductId,
          variant_id: variantId,
          quantity,
          product: {
            id: numericProductId,
            name: product.name,
            slug: product.slug,
            price: unitPrice,
            currency: product.currency || "GNF",
            brand: product.brand,
            image_url: imageUrl
          },
          variant: variant
            ? {
                id: variantId!,
                name: variant.name || [variant.attribute_name, variant.value].filter(Boolean).join(" : "),
                sku: variant.sku
              }
            : null
        });
      }
      try {
        localStorage.setItem("cellou_cart", JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    // 2. Trigger sleek notification Toast
    setToast({
      id: Date.now(),
      title: "Produit ajouté au panier !",
      productName: product.name,
      image: imageUrl,
      price: unitPrice
    });

    // 3. Sync to API if user logged in
    if (token) {
      try {
        await fetch(`${API_BASE}/account/cart`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            product_id: numericProductId,
            variant_id: variantId,
            quantity
          })
        });
      } catch (e) {
        console.warn("API serveur inaccessible pour la synchro panier.");
      }
    }
  };

  const updateQuantity = async (itemId: number | string, quantity: number) => {
    if (quantity <= 0) {
      await removeFromCart(itemId);
      return;
    }

    setCart((prevCart) => {
      const updated = prevCart.map((item) => (item.id === itemId ? { ...item, quantity } : item));
      try {
        localStorage.setItem("cellou_cart", JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    if (token && typeof itemId === "number") {
      try {
        await fetch(`${API_BASE}/account/cart/${itemId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ quantity })
        });
      } catch (e) {
        console.error("Error updating cart quantity", e);
      }
    }
  };

  const removeFromCart = async (itemId: number | string) => {
    setCart((prevCart) => {
      const updated = prevCart.filter((item) => item.id !== itemId);
      try {
        localStorage.setItem("cellou_cart", JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    if (token && typeof itemId === "number") {
      try {
        await fetch(`${API_BASE}/account/cart/${itemId}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch (e) {
        console.error("Error removing cart item", e);
      }
    }
  };

  const clearCart = async () => {
    setCart([]);
    try {
      localStorage.removeItem("cellou_cart");
    } catch (e) {}
    setCoupon(null);

    if (token) {
      try {
        await fetch(`${API_BASE}/account/cart`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch (e) {
        console.error("Error clearing cart", e);
      }
    }
  };

  const applyCoupon = async (code: string) => {
    const formattedCode = code.trim().toUpperCase();
    if (!formattedCode) return { success: false, message: "Veuillez saisir un code." };
    try {
      const params = new URLSearchParams({ code: formattedCode, amount: String(totalAmount) });
      const res = await fetch(`${API_BASE}/coupons/validate?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setCoupon({
          code: data.code,
          discount_type: data.discount_type || "percent",
          discount_value: data.discount_value,
          min_order_amount: data.min_order_amount || 0
        });
        return { success: true, message: `Coupon ${data.code} appliqué avec succès !` };
      } else {
        const err = await res.json().catch(() => ({}));
        return {
          success: false,
          message: typeof err.detail === "string" ? err.detail : "Code coupon invalide ou expiré."
        };
      }
    } catch {
      // Le coupon est toujours vérifié par le serveur : pas de code de secours hors ligne
      return { success: false, message: "Impossible de vérifier le code pour le moment. Réessayez." };
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const totalAmount = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  // Estimation affichée au client ; le montant définitif est recalculé par le serveur
  let discountAmount = 0;
  if (coupon && totalAmount >= (coupon.min_order_amount || 0)) {
    if (coupon.discount_type === "percent") {
      discountAmount = Math.round((totalAmount * Math.min(coupon.discount_value, 100)) / 100);
    } else {
      discountAmount = Math.min(coupon.discount_value, totalAmount);
    }
  }

  const finalAmount = Math.max(0, totalAmount - discountAmount);

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        totalAmount,
        discountAmount,
        finalAmount,
        coupon,
        toast,
        setToast,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon
      }}
    >
      {children}

      {/* Global Add to Cart Toast Notification */}
      {toast && (
        <div role="status" aria-live="polite" className="fixed bottom-24 inset-x-4 sm:inset-x-auto sm:right-6 sm:w-96 z-50 bg-card border-2 border-primary/40 rounded-2xl p-4 shadow-2xl backdrop-blur-xl animate-in slide-in-from-bottom-5 duration-300">
          <div className="flex items-start space-x-3">
            <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-card overflow-hidden shrink-0 border border-border">
              <img src={toast.image} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
            </div>

            <div className="flex-grow space-y-1">
              <div className="flex items-center space-x-1.5 text-xs font-bold text-emerald-500">
                <Check className="w-4 h-4 text-emerald-500 stroke-[3]" />
                <span>{toast.title}</span>
              </div>
              <h4 className="text-xs font-extrabold text-foreground line-clamp-1">
                {toast.productName}
              </h4>
              {toast.price && (
                <p className="text-xs font-black text-primary">
                  {toast.price.toLocaleString()} GNF
                </p>
              )}
            </div>

            <button
              onClick={() => setToast(null)}
              aria-label="Fermer la notification"
              className="text-muted hover:text-foreground p-1 rounded-lg hover:bg-foreground/5 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
            <span className="text-[11px] text-muted font-medium">Panier ({cartCount} article{cartCount > 1 ? "s" : ""})</span>
            <Link
              href="/panier"
              onClick={() => setToast(null)}
              className="bg-primary hover:bg-primary-hover text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all inline-flex items-center space-x-1 shadow-sm shadow-primary/20"
            >
              <span>Voir mon panier</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
