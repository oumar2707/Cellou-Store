"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, Filter, MessageCircle, FileText, ShoppingCart, ShoppingBag, Eye, Heart, Check } from "lucide-react";
import Link from "next/link";

import Header from "../../components/Header";
import Footer from "../../components/Footer";
import WhatsAppButton from "../../components/WhatsAppButton";
import { getProducts, getCategories } from "../../utils/api";
import { useCart } from "../../components/CartContext";
import { useWishlist } from "../../components/WishlistContext";

function BoutiqueContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [addedIds, setAddedIds] = useState<Record<number, boolean>>({});

  const handleAddToCart = (prod: any) => {
    addToCart(prod, null, 1);
    setAddedIds((prev) => ({ ...prev, [prod.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [prod.id]: false }));
    }, 2000);
  };


  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // Read initial filter from URL query params
  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) {
      setSelectedCategory(cat);
    } else {
      setSelectedCategory("all");
    }
  }, [searchParams]);

  useEffect(() => {
    async function loadCatalog() {
      setLoading(true);
      try {
        const catFilter = selectedCategory !== "all" ? selectedCategory : undefined;
        const [prodData, catData] = await Promise.all([
          getProducts({ category_slug: catFilter }),
          getCategories(),
        ]);
        setProducts(prodData);
        setCategories(catData);
      } catch (err) {
        console.error("Error loading boutique catalog", err);
      } finally {
        setLoading(false);
      }
    }
    loadCatalog();
  }, [selectedCategory]);

  // Filter products locally by search term
  const filteredProducts = products.filter((prod) => {
    const matchesSearch =
      prod.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prod.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (prod.description && prod.description.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesSearch;
  });

  const handleCategorySelect = (slug: string) => {
    setSelectedCategory(slug);
    if (slug === "all") {
      router.push("/boutique");
    } else {
      router.push(`/boutique?category=${slug}`);
    }
  };

  return (
    <>
      <Header />
      <main className="flex-grow pt-24 pb-20 bg-background text-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header title */}
          <div className="py-10 text-center md:text-left">
            <h1 className="text-3xl md:text-4xl font-display font-extrabold tracking-tight">
              Boutique Technologique
            </h1>
            <p className="text-muted mt-2 text-sm md:text-base max-w-2xl">
              Découvrez nos smartphones, ordinateurs et routeurs Wi-Fi. Ajoutez vos équipements au panier ou contactez-nous directement via WhatsApp.
            </p>
          </div>

          {/* Search and Filters panel */}
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Filters (Desktop) */}
            <aside className="w-full lg:w-64 shrink-0 space-y-6">
              <div className="bg-card border border-border rounded-2xl p-5 shadow-sm">
                <div className="flex items-center space-x-2 pb-4 border-b border-border mb-4">
                  <Filter className="w-4 h-4 text-primary" />
                  <h3 className="font-bold text-sm">Catégories</h3>
                </div>

                <div className="space-y-1.5">
                  <button
                    onClick={() => handleCategorySelect("all")}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
                      selectedCategory === "all"
                        ? "bg-primary text-white"
                        : "text-foreground/80 hover:bg-foreground/5 hover:text-primary"
                    }`}
                  >
                    Toutes
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => handleCategorySelect(cat.slug)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
                        selectedCategory === cat.slug
                          ? "bg-primary text-white"
                          : "text-foreground/80 hover:bg-foreground/5 hover:text-primary"
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            {/* Catalog content */}
            <div className="flex-grow space-y-6">
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  placeholder="Rechercher un modèle, une marque (iPhone, Samsung, TP-Link...)"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-card border border-border rounded-2xl pl-12 pr-4 py-3.5 text-sm placeholder-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary shadow-sm"
                />
              </div>

              {/* Product Grid */}
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array(6).fill(0).map((_, idx) => (
                    <div key={idx} className="h-96 bg-card border border-border rounded-2xl animate-pulse"></div>
                  ))}
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="text-center py-20 bg-card border border-border rounded-2xl p-8 space-y-4">
                  <ShoppingBag className="w-12 h-12 text-muted mx-auto" />
                  <h3 className="font-bold text-lg">Aucun produit trouvé</h3>
                  <p className="text-muted text-sm max-w-md mx-auto">
                    Nous n'avons pas trouvé de produits correspondant à vos critères de recherche.
                  </p>
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setSelectedCategory("all");
                      router.push("/boutique");
                    }}
                    className="bg-primary/10 hover:bg-primary text-primary hover:text-white px-5 py-2 rounded-xl text-sm font-semibold transition-all"
                  >
                    Réinitialiser les filtres
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProducts.map((prod) => {
                    const imageUrl = prod.images?.[0]?.url || prod.images?.[0]?.image_url || prod.image_url || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80";
                    const isFav = isInWishlist(prod.id);


                    return (
                      <div
                        key={prod.id}
                        className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all group flex flex-col justify-between"
                      >
                        {/* Image Frame */}
                        <div className="relative overflow-hidden aspect-square bg-background dark:bg-slate-800">
                          <img
                            src={imageUrl}
                            alt={prod.name}
                            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                          />
                          
                          {/* Heart Wishlist Button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWishlist(prod);
                            }}
                            className={`absolute top-3 right-3 p-2.5 rounded-full backdrop-blur-md shadow-md transition-all z-20 ${
                              isFav
                                ? "bg-red-500 text-white"
                                : "bg-black/30 text-white hover:bg-red-500 hover:text-white"
                            }`}
                            title={isFav ? "Retirer des favoris" : "Ajouter aux favoris"}
                          >
                            <Heart className={`w-4 h-4 ${isFav ? "fill-white" : ""}`} />
                          </button>

                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                            <Link
                              href={`/boutique/${prod.slug}`}
                              className="bg-white text-secondary p-3 rounded-full hover:scale-110 transition-transform shadow-md"
                              aria-label="Voir la fiche"
                            >
                              <Eye className="w-5 h-5" />
                            </Link>
                          </div>
                          {prod.category && (
                            <span className="absolute top-3 left-3 bg-secondary/80 text-white text-xs font-semibold px-2.5 py-1 rounded-lg backdrop-blur-sm">
                              {prod.category.name}
                            </span>
                          )}
                        </div>

                        {/* Text Metadata */}
                        <div className="p-5 flex-grow flex flex-col justify-between">
                          <div>
                            <span className="text-xs text-muted block">{prod.brand}</span>
                            <h3 className="font-bold text-base text-foreground mt-1 line-clamp-2 hover:text-primary transition-colors">
                              <Link href={`/boutique/${prod.slug}`}>{prod.name}</Link>
                            </h3>
                            <span className="text-xl font-extrabold text-primary mt-3 block">
                              {prod.price.toLocaleString()} {prod.currency}
                            </span>
                          </div>

                          {/* Dual CTA */}
                          <div className="grid grid-cols-2 gap-2 mt-6">
                            <button
                              onClick={() => handleAddToCart(prod)}
                              className={`flex items-center justify-center space-x-1.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                addedIds[prod.id]
                                  ? "bg-emerald-600 text-white shadow-sm"
                                  : "bg-primary hover:bg-primary-hover text-white shadow-md shadow-primary/20"
                              }`}
                            >
                              {addedIds[prod.id] ? (
                                <>
                                  <Check className="w-3.5 h-3.5 stroke-[3] animate-bounce" />
                                  <span>Ajouté !</span>
                                </>
                              ) : (
                                <>
                                  <ShoppingCart className="w-3.5 h-3.5" />
                                  <span>Au Panier</span>
                                </>
                              )}
                            </button>
                            <Link
                              href={`/boutique/${prod.slug}`}
                              className="flex items-center justify-center space-x-1.5 border border-border hover:border-primary text-foreground py-2.5 rounded-xl text-xs font-semibold transition-all"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Détails</span>
                            </Link>
                          </div>

                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}

export default function Boutique() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center text-foreground font-bold">Chargement...</div>}>
      <BoutiqueContent />
    </Suspense>
  );
}
