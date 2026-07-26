"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { BookOpen, Calendar, ArrowRight, User } from "lucide-react";

import Header from "../../components/Header";
import Footer from "../../components/Footer";
import WhatsAppButton from "../../components/WhatsAppButton";
import { getBlogPosts } from "../../utils/api";

export default function BlogPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPosts() {
      try {
        const data = await getBlogPosts();
        setPosts(data);
      } catch (err) {
        console.error("Error loading blog posts", err);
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
        {/* Banner */}
        <section className="bg-slate-50 dark:bg-slate-900/50 py-16 border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
            <span className="text-primary text-sm font-bold tracking-wider uppercase">Blog & Conseils</span>
            <h1 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight mt-2 flex items-center justify-center">
              <BookOpen className="w-8 h-8 mr-3 text-primary animate-pulse" />
              L'Espace Conseils Tech
            </h1>
            <p className="text-muted mt-4 text-sm md:text-base leading-relaxed">
              Découvrez nos guides d'achat de matériel informatique, astuces de cybersécurité pour vos réseaux d'entreprise à Conakry et conseils de maintenance.
            </p>
          </div>
        </section>

        {/* Blog Grid */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {Array(2).fill(0).map((_, i) => (
                  <div key={i} className="h-96 bg-card border border-border rounded-2xl animate-pulse"></div>
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-16 bg-card border border-border rounded-2xl p-8">
                <p className="text-muted text-sm">Aucun article publié actuellement.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {posts.map((post) => {
                  const imageUrl = post.image_url || "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=600&auto=format&fit=crop&q=80";
                  
                  return (
                    <article
                      key={post.id}
                      className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col group"
                    >
                      {/* Image frame */}
                      <div className="relative aspect-video overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img
                          src={imageUrl}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                        />
                      </div>

                      {/* Content panel */}
                      <div className="p-6 md:p-8 flex-grow flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          {/* Meta */}
                          <div className="flex items-center text-xs text-muted space-x-4">
                            <span className="flex items-center">
                              <Calendar className="w-3.5 h-3.5 mr-1 text-primary" />
                              {new Date(post.published_at).toLocaleDateString()}
                            </span>
                            <span className="flex items-center">
                              <User className="w-3.5 h-3.5 mr-1 text-primary" />
                              {post.author?.full_name || "AOD Expert"}
                            </span>
                          </div>

                          <h3 className="font-display font-bold text-xl md:text-2xl text-foreground group-hover:text-primary transition-colors line-clamp-2">
                            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                          </h3>

                          <p className="text-muted text-sm leading-relaxed line-clamp-3">
                            {post.summary}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-border flex justify-end">
                          <Link
                            href={`/blog/${post.slug}`}
                            className="inline-flex items-center text-xs font-bold uppercase tracking-wider text-primary group-hover:translate-x-1 transition-transform"
                          >
                            <span>Lire la suite</span>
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
