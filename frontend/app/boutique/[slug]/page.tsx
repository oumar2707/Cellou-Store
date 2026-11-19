"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { ArrowLeft, MessageCircle, FileText, ShoppingCart, ShoppingBag, CheckCircle, AlertTriangle, Check, Sparkles } from "lucide-react";

import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import WhatsAppButton from "../../../components/WhatsAppButton";
import { getProductBySlug, getProducts } from "../../../utils/api";
import { useCart } from "../../../components/CartContext";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default function ProductDetail({ params }: PageProps) {
  const { slug } = use(params);
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState<any | null>(null);
  const [similarProducts, setSimilarProducts] = useState<any[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [added, setAdded] = useState(false);


  useEffect(() => {
    async function loadProductData() {
      setLoading(true);
      try {
        const prod = await getProductBySlug(slug);
        if (prod) {
          setProduct(prod);
          // Set initial variant if available
          if (prod.variants && prod.variants.length > 0) {
            setSelectedVariant(prod.variants[0]);
          } else {
            setSelectedVariant(null);
          }
          
          // Load similar products in the same category
          const categorySlug = prod.category?.slug;
          const allProds = await getProducts({ category_slug: categorySlug });
          setSimilarProducts(allProds.filter((p: any) => p.id !== prod.id).slice(0, 4));
        } else {
          setProduct(null);
        }
      } catch (err) {
        console.error("Error loading product", err);
      } finally {
        setLoading(false);
      }
    }
    loadProductData();
  }, [slug]);

  if (loading) {
    return (
      <>
        <Header />
        <main className="flex-grow pt-28 pb-20 bg-background text-foreground flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-muted text-sm">Chargement du produit...</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Header />
        <main className="flex-grow pt-28 pb-20 bg-background text-foreground flex items-center justify-center">
          <div className="text-center space-y-6 max-w-md px-4">
            <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto" />
            <h1 className="text-2xl font-bold font-display">Produit introuvable</h1>
            <p className="text-muted text-sm leading-relaxed">
              Le produit que vous recherchez n'existe pas ou a été retiré de notre catalogue.
            </p>
            <Link
              href="/boutique"
              className="inline-flex items-center space-x-2 bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-md hover:bg-primary-hover transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Retourner à la boutique</span>
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Calculate current price based on selected variant
  const basePrice = product.price;
  const priceModifier = selectedVariant ? selectedVariant.price_modifier : 0;
  const currentPrice = basePrice + priceModifier;
  const currentSku = selectedVariant ? selectedVariant.sku : product.sku || "AOD-MCT-PROD";
  const currentStock = selectedVariant ? selectedVariant.stock : product.stock;

  const images = product.images && product.images.length > 0
    ? product.images.map((img: any) => ({
        ...img,
        image_url: img.url || img.image_url || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80"
      }))
    : [{ image_url: product.image_url || product.url || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80" }];


  // Formulate WhatsApp detailed purchase link
  const variantText = selectedVariant ? ` (Variante: ${selectedVariant.name})` : "";
  const waMessage = `Bonjour AOD Mobile, je souhaite commander le produit suivant :\n\n- Nom : ${product.name}${variantText}\n- SKU : ${currentSku}\n- Prix : ${currentPrice.toLocaleString()} GNF\n\nMerci de me recontacter pour planifier la livraison.`;
  const waUrl = `https://wa.me/224629195203?text=${encodeURIComponent(waMessage)}`;

  return (
    <>
      <Header />
      <main className="flex-grow pt-28 pb-20 bg-background text-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back button */}
          <Link
            href="/boutique"
            className="inline-flex items-center space-x-2 text-sm text-muted hover:text-primary mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retourner aux produits</span>
          </Link>

          {/* Product main row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
            {/* Gallery Frame */}
            <div className="space-y-4">
              <div className="aspect-square bg-card border border-border rounded-2xl overflow-hidden shadow-sm flex items-center justify-center">
                <img
                  src={images[activeImageIndex].image_url}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              
              {images.length > 1 && (
                <div className="grid grid-cols-4 gap-4">
                  {images.map((img: any, idx: number) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`aspect-square bg-card border rounded-xl overflow-hidden transition-all ${
                        activeImageIndex === idx ? "border-primary ring-2 ring-primary/20" : "border-border hover:border-muted"
                      }`}
                    >
                      <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details column */}
            <div className="flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full">
                    {product.category?.name || "Rayon Tech"}
                  </span>
                  
                  {currentStock > 0 ? (
                    <span className="flex items-center space-x-1 text-xs text-emerald-500 font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-md">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>En Stock ({currentStock})</span>
                    </span>
                  ) : (
                    <span className="text-xs text-red-500 font-semibold bg-red-500/10 px-2.5 py-1 rounded-md">
                      Rupture de Stock
                    </span>
                  )}
                </div>

                <h1 className="text-3xl font-display font-extrabold tracking-tight">
                  {product.name}
                </h1>
                
                <div className="text-xs text-muted flex space-x-6">
                  <span>Marque : <strong className="text-foreground">{product.brand}</strong></span>
                  <span>SKU : <strong className="text-foreground">{currentSku}</strong></span>
                </div>

                <div className="py-4 border-y border-border">
                  <span className="text-3xl font-extrabold text-foreground">
                    {currentPrice.toLocaleString()} {product.currency}
                  </span>
                </div>

                {/* Short description */}
                <p className="text-muted text-sm leading-relaxed">
                  {product.short_description}
                </p>

                {/* Variant selector if present */}
                {product.variants && product.variants.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <label className="block text-xs font-bold uppercase text-foreground">
                      Choisissez une Variante / Couleur
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {product.variants.map((v: any) => (
                        <button
                          key={v.id}
                          onClick={() => setSelectedVariant(v)}
                          className={`px-4 py-3 rounded-xl border text-sm font-semibold text-left transition-all flex flex-col justify-between ${
                            selectedVariant?.id === v.id
                              ? "border-primary bg-primary/5 text-primary"
                              : "border-border bg-card text-foreground/80 hover:border-muted"
                          }`}
                        >
                          <span>{v.name}</span>
                          <span className="text-xs text-muted mt-1">
                            {v.price_modifier === 0
                              ? "Prix standard"
                              : `${v.price_modifier > 0 ? "+" : ""}${v.price_modifier.toLocaleString()} GNF`}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-6 border-t border-border">
                <button
                  onClick={() => {
                    addToCart(product, selectedVariant, 1);
                    setAdded(true);
                    setTimeout(() => setAdded(false), 2000);
                  }}
                  className={`w-full flex items-center justify-center space-x-2 py-4 rounded-xl font-bold shadow-lg transition-all transform hover:-translate-y-0.5 ${
                    added
                      ? "bg-emerald-600 text-white shadow-emerald-500/20"
                      : "bg-primary hover:bg-primary-hover text-white shadow-primary/25"
                  }`}
                >
                  {added ? (
                    <>
                      <Check className="w-5 h-5 stroke-[3] animate-bounce" />
                      <span>Ajouté au Panier ! ✓</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-5 h-5" />
                      <span>Ajouter au Panier</span>
                    </>
                  )}
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Link
                    href={`/contact?type=devis&product=${product.id}${selectedVariant ? `&variant=${selectedVariant.id}` : ""}`}
                    className="flex items-center justify-center space-x-2 border-2 border-primary/30 hover:border-primary text-primary hover:bg-primary/5 py-3.5 rounded-xl font-bold transition-all text-sm"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Demander un Devis</span>
                  </Link>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center space-x-2 bg-[#25D366] hover:bg-[#20ba5a] text-white py-3.5 rounded-xl font-bold shadow-md shadow-green-500/10 transition-all text-sm"
                  >
                    <MessageCircle className="w-4 h-4 fill-white" />
                    <span>Commander sur WhatsApp</span>
                  </a>
                </div>
              </div>

            </div>
          </div>

          {/* Description blocks */}
          <div className="mb-20">
            <h2 className="text-xl font-bold font-display pb-3 border-b border-border mb-6">
              Description Détaillée
            </h2>
            <div className="prose dark:prose-invert max-w-none text-muted text-sm leading-relaxed space-y-4">
              <p>{product.description}</p>
            </div>
            
            {/* Tech specifications grid */}
            <div className="bg-card border border-border rounded-2xl p-6 mt-10">
              <h3 className="font-bold text-sm mb-4">Fiche technique du produit</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted">Marque</span>
                  <span className="font-semibold text-foreground">{product.brand}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted">Numéro de modèle</span>
                  <span className="font-semibold text-foreground">{product.model_number || "Non spécifié"}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted">Référence de base</span>
                  <span className="font-semibold text-foreground">{product.sku || "N/A"}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border">
                  <span className="text-muted">Garantie</span>
                  <span className="font-semibold text-foreground">6 à 12 mois constructeur</span>
                </div>
              </div>
            </div>
          </div>

          {/* Similar Products */}
          {similarProducts.length > 0 && (
            <div>
              <h2 className="text-2xl font-display font-extrabold tracking-tight mb-8">
                Produits Similaires
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {similarProducts.map((prod) => {
                  const sImageUrl = prod.images?.[0]?.url || prod.images?.[0]?.image_url || prod.image_url || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80";

                  
                  const sWaMessage = `Bonjour AOD Mobile, je suis intéressé par le produit similaire "${prod.name}" (${prod.price.toLocaleString()} GNF) vu sur le site.`;
                  const sWaUrl = `https://wa.me/224629195203?text=${encodeURIComponent(sWaMessage)}`;

                  return (
                    <div
                      key={prod.id}
                      className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all group flex flex-col justify-between"
                    >
                      <div className="relative overflow-hidden aspect-square bg-background dark:bg-slate-800">
                        <img
                          src={sImageUrl}
                          alt={prod.name}
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                        />
                      </div>
                      <div className="p-5 flex-grow flex flex-col justify-between">
                        <div>
                          <span className="text-xs text-muted block">{prod.brand}</span>
                          <h3 className="font-bold text-sm text-foreground mt-1 line-clamp-2 hover:text-primary transition-colors">
                            <Link href={`/boutique/${prod.slug}`}>{prod.name}</Link>
                          </h3>
                          <span className="text-base font-extrabold text-foreground mt-2 block">
                            {prod.price.toLocaleString()} {prod.currency}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 mt-4">
                          <Link
                            href={`/contact?type=devis&product=${prod.id}`}
                            className="flex items-center justify-center space-x-1 border border-border hover:border-primary text-foreground hover:text-primary py-2 rounded-xl text-xs font-semibold transition-all"
                          >
                            <FileText className="w-3 h-3" />
                            <span>Devis</span>
                          </Link>
                          <a
                            href={sWaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center space-x-1 bg-[#25D366] text-white py-2 rounded-xl text-xs font-bold transition-all"
                          >
                            <MessageCircle className="w-3 h-3 fill-white" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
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
