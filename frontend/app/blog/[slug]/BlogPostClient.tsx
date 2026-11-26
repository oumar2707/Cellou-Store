"use client";

import { SITE_URL } from "../../../utils/config";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, User, BookOpen } from "lucide-react";

import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import WhatsAppButton from "../../../components/WhatsAppButton";
import WhatsAppIcon from "../../../components/WhatsAppIcon";
import { getBlogPostBySlug } from "../../../utils/api";
import { STORE } from "../../../utils/site";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function BlogPostClient({ slug }: { slug: string }) {
  const [post, setPost] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPost() {
      setLoading(true);
      try {
        const data = await getBlogPostBySlug(slug);
        setPost(data);
      } catch (err) {
        console.error("Error loading blog post", err);
      } finally {
        setLoading(false);
      }
    }
    loadPost();
  }, [slug]);

  if (loading) {
    return (
      <>
        <Header />
        <main className="flex-grow pt-28 pb-20 bg-background text-foreground flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-muted text-sm">Chargement de l&apos;article...</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!post) {
    return (
      <>
        <Header />
        <main className="flex-grow pt-28 pb-20 bg-background text-foreground flex items-center justify-center">
          <div className="text-center space-y-6 max-w-md px-4">
            <BookOpen className="w-16 h-16 text-muted mx-auto" />
            <h1 className="text-2xl font-bold font-display">Article introuvable</h1>
            <p className="text-muted text-sm">Cet article n&apos;existe pas ou a été retiré.</p>
            <Link href="/blog" className="inline-flex items-center space-x-2 bg-primary text-white px-6 py-3 rounded-xl font-bold hover:bg-primary-hover transition-all">
              <ArrowLeft className="w-4 h-4" />
              <span>Retourner au blog</span>
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const imageUrl = post.cover_image || post.image_url || "/brand/product-placeholder.svg";

  const waShareMessage = `J'ai lu cet article sur le blog de ${STORE.name} :\n"${post.title}"\n\nDécouvrez-le ici : ${SITE_URL}/blog/${post.slug}`;
  const waUrl = `https://wa.me/?text=${encodeURIComponent(waShareMessage)}`;

  return (
    <>
      <Header />
      <main className="flex-grow pt-24 pb-20 bg-background text-foreground">
        {/* Hero Image */}
        <div className="relative h-72 md:h-96 overflow-hidden bg-secondary">
          <img src={imageUrl} alt="" fetchPriority="high" decoding="async" className="w-full h-full object-cover opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
          <div className="absolute bottom-0 left-0 right-0 max-w-4xl mx-auto px-4 pb-10">
            <Link href="/blog" className="inline-flex items-center space-x-2 text-sm text-white/70 hover:text-white mb-4 transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span>Tous les articles</span>
            </Link>
            <h1 className="text-2xl md:text-4xl font-display font-extrabold text-white tracking-tight">
              {post.title}
            </h1>
            <div className="flex items-center text-xs text-white/60 space-x-6 mt-3">
              <span className="flex items-center">
                <Calendar className="w-3.5 h-3.5 mr-1.5 text-primary" />
                {post.published_at ? new Date(post.published_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : ""}
              </span>
              <span className="flex items-center">
                <User className="w-3.5 h-3.5 mr-1.5 text-primary" />
                {post.author?.full_name || `L'équipe ${STORE.name}`}
              </span>
            </div>
          </div>
        </div>

        {/* Article content */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Main content */}
            <div className="lg:col-span-2">
              <div className="prose dark:prose-invert max-w-none text-foreground text-sm leading-relaxed space-y-6">
                {post.excerpt && <p className="text-lg font-medium text-foreground/80">{post.excerpt}</p>}
                {/* Contenu nettoyé côté serveur (nh3) avant d'être renvoyé par l'API */}
                <div dangerouslySetInnerHTML={{ __html: post.content || "" }} />
              </div>
            </div>

            {/* Sidebar */}
            <aside className="space-y-6">
              {/* Share */}
              <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
                <h2 className="font-bold text-sm">Partager cet article</h2>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center space-x-2 bg-[#25D366] hover:bg-[#20ba5a] text-white py-3 rounded-xl text-sm font-bold transition-all w-full"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>Partager sur WhatsApp</span>
                </a>
              </div>

              {/* CTA panel */}
              <div className="bg-gradient-to-br from-primary/5 to-indigo-500/5 border border-primary/20 rounded-2xl p-5 space-y-3">
                <h2 className="font-bold text-sm">Envie de vous équiper ?</h2>
                <p className="text-muted text-xs leading-relaxed">
                  Retrouvez nos smartphones, ordinateurs et accessoires au Marché Central de {STORE.city}. {STORE.tagline}
                </p>
                <Link
                  href="/boutique"
                  className="flex items-center justify-center w-full bg-primary text-white py-3 rounded-xl text-xs font-bold hover:bg-primary-hover transition-colors"
                >
                  Voir la boutique
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
