"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth, API_BASE } from "./AuthContext";
import { useToast } from "./ToastContext";
import { useI18n, fmt } from "./LanguageContext";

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

type CartContextType = {
  cart: CartItemType[];
  cartCount: number;
  totalAmount: number;
  discountAmount: number;
  finalAmount: number;
  coupon: CouponType | null;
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
  const toast = useToast();
  const { t } = useI18n();

  // Panier du compte si connecté, sinon panier du navigateur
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
      } catch {
        console.warn("API serveur temporairement inaccessible, chargement du panier local.");
      }
    }

    // Panier du navigateur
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


  const addToCart = async (product: any, variant?: any, quantity: number = 1) => {
    if (!product || product.id === undefined || product.id === null) {
      console.error("Produit invalide passé à addToCart:", product);
      return;
    }

    const numericProductId = Number(product.id);
    const variantId = variant?.id ? Number(variant.id) : null;
    const imageUrl = product.images?.[0]?.url || product.image_url || "/brand/product-placeholder.svg";
    const unitPrice = (product.price || 0) + (variant ? (variant.price_modifier || 0) : 0);


    // 1. Mise à jour immédiate du panier
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) => item.product_id === numericProductId && item.variant_id === variantId
      );

      const updated = [...prevCart];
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
      } catch {}
      return updated;
    });

    // 2. Notification « produit ajouté »
    toast.show({
      type: "success",
      title: t.toast.addedToCart,
      message: unitPrice ? `${product.name} · ${Number(unitPrice).toLocaleString("fr-FR")} GNF` : product.name,
      image: imageUrl,
      action: { label: t.toast.viewCart, href: "/panier" },
    });

    // 3. Synchronisation avec le compte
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
      } catch {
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
      } catch {}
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
      } catch {}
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
    } catch {}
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
    if (!formattedCode) return { success: false, message: t.coupon.enterCode };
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
        return { success: true, message: fmt(t.coupon.applied, { code: data.code }) };
      } else {
        const err = await res.json().catch(() => ({}));
        return {
          success: false,
          message: typeof err.detail === "string" ? err.detail : t.coupon.invalid
        };
      }
    } catch {
      // Le coupon est toujours vérifié par le serveur : pas de code de secours hors ligne
      return { success: false, message: t.coupon.unavailable };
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
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon
      }}
    >
      {children}

    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
