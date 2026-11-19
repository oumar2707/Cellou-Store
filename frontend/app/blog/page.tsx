"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { BookOpen, Calendar, ArrowRight, User, Sparkles, Clock, Compass } from "lucide-react";

import Header from "../../components/Header";
import Footer from "../../components/Footer";
import WhatsAppButton from "../../components/WhatsAppButton";
import { getBlogPosts } from "../../utils/api";

export default function BlogPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const defaultGuides = [
    {
      id: 1,
      title: "Comment choisir son PC portable professionnel à Conakry en 2026 ?",
      slug: "comment-choisir-son-pc-portable-professionnel-conakry-2026",
      excerpt: "Guide d'achat complet sur la RAM, le processeur, l'autonomie et le stockage adapté au climat et besoins en Guinée.",
      cover_image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80",
      published_at: "2026-07-20",
      category: "Guide d'achat",
      read_time: "5 min"
    },
    {
      id: 2,
      title: "5 astuces infaillibles pour booster la couverture Wi-Fi de vos bureaux",
      slug: "5-astuces-infaillibles-pour-booster-la-couverture-wifi-de-vos-bureaux",
      excerpt: "Éliminez les zones mortes et optimisez le débit de vos routeurs TP-Link et Huawei avec nos conseils d'experts.",
      cover_image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&auto=format&fit=crop&q=80",
      published_at: "2026-07-18",
      category: "Réseaux & IT",
      read_time: "4 min"
    },
    {
      id: 3,
      title: "Samsung S24 Ultra vs iPhone 15 Pro Max : Le duel des Titans à Conakry",
      slug: "samsung-s24-ultra-vs-iphone-15-pro-max-le-duel-des-titans-conakry",
      excerpt: "Comparatif détaillé sur l'autonomie, la qualité photo, le système et la valeur de revente en Guinée.",
      cover_image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&auto=format&fit=crop&q=80",
      published_at: "2026-07-15",
      category: "Comparatif",
      read_time: "6 min"
    }
  ];

  useEffect(() => {
    async function loadPosts() {
      try {
        const data = await getBlogPosts();
        if (data && data.length > 0) {
          setPosts(data);
        } else {
          setPosts(defaultGuides);
        }
      } catch (err) {
        setPosts(defaultGuides);
      } finally {
        setLoading(false);
      }
    }
    loadPosts();
  }, []);

  return (
    <>
      <Header />
      <main className="flex-grow pt-24 pb-20 bg-background text-foreground">
        
        {/* HERO BANNER */}
        <section className="bg-background dark:bg-slate-900/50 py-16 border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
            <span className="inline-flex items-center space-x-1.5 bg-primary/10 text-primary text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider mb-3">
              <Compass className="w-3.5 h-3.5" />
              <span>Guide & Expertise Tech</span>
            </span>

            <h1 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight mt-2 flex items-center justify-center">
              <BookOpen className="w-8 h-8 mr-3 text-primary animate-pulse" />
              L'Espace Conseils & Actualités Tech
            </h1>
            
            <p className="text-muted mt-4 text-sm md:text-base leading-relaxed">
              Découvrez nos guides d'achat de matériel informatique, astuces de configuration réseau pour vos locaux à Conakry et comparatifs de smartphones haut de gamme.
            </p>
          </div>
        </section>

        {/* BLOG POSTS GRID */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {Array(3).fill(0).map((_, i) => (
                  <div key={i} className="h-96 bg-card border border-border rounded-3xl animate-pulse"></div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {posts.map((post) => {
                  const imageUrl = post.cover_image || post.image_url || "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=600&auto=format&fit=crop&q=80";
                  
                  return (
                    <article
                      key={post.id}
                      className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col group"
                    >
                      {/* Image frame */}
                      <div className="relative aspect-video overflow-hidden bg-background dark:bg-slate-800">
                        <img
                          src={imageUrl}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        {post.category && (
                          <span className="absolute top-3 left-3 bg-secondary/90 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-lg backdrop-blur-md">
                            {typeof post.category === "object" ? post.category.name : post.category}
                          </span>
                        )}
                      </div>

                      {/* Content panel */}
                      <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-xs text-muted">
                            <span className="flex items-center">
                              <Calendar className="w-3.5 h-3.5 mr-1 text-primary" />
                              {post.published_at ? new Date(post.published_at).toLocaleDateString() : "Juillet 2026"}
                            </span>
                            <span className="flex items-center text-primary font-semibold">
                              <Clock className="w-3.5 h-3.5 mr-1" />
                              {post.read_time || "5 min"}
                            </span>
                          </div>

                          <h3 className="font-display font-bold text-lg md:text-xl text-foreground group-hover:text-primary transition-colors line-clamp-2">
                            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                          </h3>

                          <p className="text-muted text-xs leading-relaxed line-clamp-3">
                            {post.excerpt || post.summary}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-border flex items-center justify-between">
                          <span className="text-[11px] font-bold text-muted">Par l'Équipe AOD Tech</span>
                          <Link
                            href={`/blog/${post.slug}`}
                            className="inline-flex items-center text-xs font-extrabold uppercase tracking-wider text-primary group-hover:translate-x-1 transition-transform"
                          >
                            <span>Lire l'article</span>
                            <ArrowRight className="w-4 h-4 ml-1" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
