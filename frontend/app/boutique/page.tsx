"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, Filter, ShoppingCart, ShoppingBag, Eye, Heart, Check } from "lucide-react";
import Link from "next/link";

import Header from "../../components/Header";
import Footer from "../../components/Footer";
import WhatsAppButton from "../../components/WhatsAppButton";
import Pagination, { paginate, useCenterActive } from "../../components/Pagination";
import { getProducts, getCategories } from "../../utils/api";
import { useCart } from "../../components/CartContext";
import { useWishlist } from "../../components/WishlistContext";
import { useI18n } from "../../components/LanguageContext";

const PAGE_SIZE = 12;

function BoutiqueContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { t } = useI18n();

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
  const categoryRowRef = useCenterActive<HTMLDivElement>(`${selectedCategory}-${categories.length}`);

  // Filtre initial lu dans l'URL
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

  // Recherche locale dans les produits
  const filteredProducts = products.filter((prod) => {
    const matchesSearch =
      prod.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prod.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (prod.description && prod.description.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesSearch;
  });

  // Page courante dans l'URL (?page=2) : le bouton « retour » du navigateur la conserve
  const setPage = (p: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (p <= 1) params.delete("page");
    else params.set("page", String(p));
    const qs = params.toString();
    router.push(qs ? `/boutique?${qs}` : "/boutique", { scroll: false });
  };
  const pager = paginate(filteredProducts, PAGE_SIZE, Number(searchParams.get("page")) || 1, setPage);

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    if (searchParams.get("page")) setPage(1);
  };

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
          <div className="py-10 text-center md:text-start">
            <h1 className="text-3xl md:text-4xl font-display font-extrabold tracking-tight">
              {t.shop.title}
            </h1>
            <p className="text-muted mt-2 text-sm md:text-base max-w-2xl">
              {t.shop.intro}
            </p>
          </div>

          {/* Recherche et filtres */}
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Filters (Desktop) */}
            <aside className="w-full lg:w-64 shrink-0 space-y-6">
              <div className="lg:bg-card lg:border lg:border-border lg:rounded-2xl lg:p-5 lg:shadow-sm">
                <div className="hidden lg:flex items-center space-x-2 pb-4 border-b border-border mb-4">
                  <Filter className="w-4 h-4 text-primary" />
                  <h3 className="font-bold text-sm">{t.shop.categories}</h3>
                </div>

                <div ref={categoryRowRef} className="relative flex lg:flex-col gap-2 lg:gap-1.5 overflow-x-auto lg:overflow-visible -mx-4 px-4 lg:mx-0 lg:px-0 pb-1 lg:pb-0 [scrollbar-width:none]">
                  <button
                    onClick={() => handleCategorySelect("all")}
                    data-active={selectedCategory === "all"}
                    className={`shrink-0 whitespace-nowrap lg:w-full text-start px-4 lg:px-3 py-2 rounded-full lg:rounded-xl text-sm font-semibold transition-all border lg:border-0 ${
                      selectedCategory === "all"
                        ? "bg-primary text-white border-primary"
                        : "bg-card lg:bg-transparent border-border text-foreground/80 hover:bg-foreground/5 hover:text-primary"
                    }`}
                  >
                    {t.shop.all}
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => handleCategorySelect(cat.slug)}
                      data-active={selectedCategory === cat.slug}
                      className={`shrink-0 whitespace-nowrap lg:w-full text-start px-4 lg:px-3 py-2 rounded-full lg:rounded-xl text-sm font-semibold transition-all border lg:border-0 ${
                        selectedCategory === cat.slug
                          ? "bg-primary text-white border-primary"
                          : "bg-card lg:bg-transparent border-border text-foreground/80 hover:bg-foreground/5 hover:text-primary"
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            {/* Catalog content */}
            <div id="catalogue" className="flex-grow space-y-6 scroll-mt-28">
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-5 h-5 absolute start-4 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  placeholder={t.shop.searchPlaceholder}
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full bg-card border border-border rounded-2xl ps-12 pe-4 py-3.5 text-sm placeholder-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary shadow-sm"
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
                  <h3 className="font-bold text-lg">{t.shop.noProducts}</h3>
                  <p className="text-muted text-sm max-w-md mx-auto">
                    {t.shop.noProductsText}
                  </p>
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setSelectedCategory("all");
                      router.push("/boutique");
                    }}
                    className="bg-primary/10 hover:bg-primary text-primary hover:text-white px-5 py-2 rounded-xl text-sm font-semibold transition-all"
                  >
                    {t.shop.resetFilters}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pager.pageItems.map((prod) => {
                    const imageUrl = prod.images?.[0]?.url || "/brand/product-placeholder.svg";
                    const isFav = isInWishlist(prod.id);


                    return (
                      <div
                        key={prod.id}
                        className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all group flex flex-col justify-between"
                      >
                        {/* Image Frame */}
                        <div className="relative overflow-hidden aspect-square bg-background dark:bg-card">
                          <img
                  loading="lazy"
                  decoding="async"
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
                            className={`absolute top-3 end-3 p-2.5 rounded-full backdrop-blur-md shadow-md transition-all z-20 ${
                              isFav
                                ? "bg-red-500 text-white"
                                : "bg-black/30 text-white hover:bg-red-500 hover:text-white"
                            }`}
                            title={isFav ? t.shop.removeFavorite : t.shop.addFavorite}
                            aria-label={isFav ? t.shop.removeFavorite : t.shop.addFavorite}
                          >
                            <Heart className={`w-4 h-4 ${isFav ? "fill-white" : ""}`} />
                          </button>

                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                            <Link
                              href={`/boutique/${prod.slug}`}
                              className="bg-white text-secondary p-3 rounded-full hover:scale-110 transition-transform shadow-md"
                              aria-label={t.shop.viewProduct}
                            >
                              <Eye className="w-5 h-5" />
                            </Link>
                          </div>
                          {prod.category && (
                            <span className="absolute top-3 start-3 bg-secondary/80 text-white text-xs font-semibold px-2.5 py-1 rounded-lg backdrop-blur-sm">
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
                                  <span>{t.shop.added}</span>
                                </>
                              ) : (
                                <>
                                  <ShoppingCart className="w-3.5 h-3.5" />
                                  <span>{t.shop.toCart}</span>
                                </>
                              )}
                            </button>
                            <Link
                              href={`/boutique/${prod.slug}`}
                              className="flex items-center justify-center space-x-1.5 border border-border hover:border-primary text-foreground py-2.5 rounded-xl text-xs font-semibold transition-all"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>{t.shop.details}</span>
                            </Link>
                          </div>

                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {!loading && (
                <Pagination
                  page={pager.page}
                  pageCount={pager.pageCount}
                  onPageChange={pager.setPage}
                  scrollTargetId="catalogue"
                  total={pager.total}
                  from={pager.from}
                  to={pager.to}
                />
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
  const { t } = useI18n();
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center text-foreground font-bold">{t.common.loading}</div>}>
      <BoutiqueContent />
    </Suspense>
  );
}
