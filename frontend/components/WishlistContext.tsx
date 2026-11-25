"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth, API_BASE } from "./AuthContext";

export type WishlistItemType = {
  id?: number | string;
  product_id: number;
  product?: any;
};

type WishlistContextType = {
  wishlist: WishlistItemType[];
  wishlistCount: number;
  isInWishlist: (productId: number) => boolean;
  toggleWishlist: (product: any) => Promise<void>;
};

const WishlistContext = createContext<WishlistContextType>({
  wishlist: [],
  wishlistCount: 0,
  isInWishlist: () => false,
  toggleWishlist: async () => {},
});

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { token, user } = useAuth();
  const [wishlist, setWishlist] = useState<WishlistItemType[]>([]);

  const loadWishlist = useCallback(async () => {
    if (token) {
      try {
        const res = await fetch(`${API_BASE}/account/wishlist`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setWishlist(data);
          return;
        }
      } catch (e) {
        console.error("Wishlist sync error", e);
      }
    }

    // Local storage fallback
    try {
      const saved = localStorage.getItem("cellou_wishlist");
      if (saved) {
        setWishlist(JSON.parse(saved));
      }
    } catch {
      setWishlist([]);
    }
  }, [token]);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist, user]);

  const saveLocalWishlist = (newList: WishlistItemType[]) => {
    setWishlist(newList);
    localStorage.setItem("cellou_wishlist", JSON.stringify(newList));
  };

  const isInWishlist = (productId: number) => {
    return wishlist.some((item) => item.product_id === productId);
  };

  const toggleWishlist = async (product: any) => {
    const isPresent = isInWishlist(product.id);

    if (token) {
      try {
        if (isPresent) {
          await fetch(`${API_BASE}/account/wishlist/${product.id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` }
          });
        } else {
          await fetch(`${API_BASE}/account/wishlist`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ product_id: product.id })
          });
        }
        await loadWishlist();
        return;
      } catch (e) {
        console.error("Error toggling wishlist via API", e);
      }
    }

    if (isPresent) {
      const updated = wishlist.filter((item) => item.product_id !== product.id);
      saveLocalWishlist(updated);
    } else {
      const updated = [
        ...wishlist,
        {
          id: `local_${Date.now()}`,
          product_id: product.id,
          product: {
            id: product.id,
            name: product.name,
            slug: product.slug,
            price: product.price,
            currency: product.currency || "GNF",
            brand: product.brand,
            image_url: product.images?.[0]?.image_url || product.image_url
          }
        }
      ];
      saveLocalWishlist(updated);
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        wishlistCount: wishlist.length,
        isInWishlist,
        toggleWishlist
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}
