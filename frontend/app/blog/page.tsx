"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { BookOpen, Calendar, ArrowRight, Clock, Compass } from "lucide-react";

import Header from "../../components/Header";
import Footer from "../../components/Footer";
import WhatsAppButton from "../../components/WhatsAppButton";
import Pagination, { usePagination } from "../../components/Pagination";
import { getBlogPosts } from "../../utils/api";
import { useI18n, fmt } from "../../components/LanguageContext";

export default function BlogPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const pager = usePagination(posts, 9);
  const { t, dateLocale } = useI18n();

  useEffect(() => {
    getBlogPosts().then((data) => {
      setPosts(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }, []);

  return (
    <>
      <Header />
      <main className="flex-grow pt-24 pb-20 bg-background text-foreground">
        
        {/* HERO BANNER */}
        <section className="bg-background dark:bg-card/50 py-16 border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
            <span className="inline-flex items-center space-x-1.5 bg-primary/10 text-primary text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider mb-3">
              <Compass className="w-3.5 h-3.5" />
              <span>{t.blog.kicker}</span>
            </span>

            <h1 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight mt-2 flex items-center justify-center">
              <BookOpen className="w-8 h-8 me-3 text-primary" aria-hidden="true" />
              {t.blog.title}
            </h1>
            
            <p className="text-muted mt-4 text-sm md:text-base leading-relaxed">
              {t.blog.intro}
            </p>
          </div>
        </section>

        {/* BLOG POSTS GRID */}
        <section id="articles" className="py-16 scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {Array(3).fill(0).map((_, i) => (
                  <div key={i} className="h-96 bg-card border border-border rounded-3xl animate-pulse"></div>
                ))}
              </div>
            ) : posts.length === 0 ? (
              <p className="text-center text-muted py-12">{t.blog.noPosts}</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {pager.pageItems.map((post) => {
                  const imageUrl = post.cover_image || post.image_url || "/brand/product-placeholder.svg";

                  return (
                    <article
                      key={post.id}
                      className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col group"
                    >
                      {/* Image frame */}
                      <div className="relative aspect-video overflow-hidden bg-background dark:bg-card">
                        <img
                          src={imageUrl}
                          alt={post.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        {post.category && (
                          <span className="absolute top-3 start-3 bg-secondary/90 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-lg backdrop-blur-md">
                            {typeof post.category === "object" ? post.category.name : post.category}
                          </span>
                        )}
                      </div>

                      {/* Content panel */}
                      <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-xs text-muted">
                            <span className="flex items-center">
                              <Calendar className="w-3.5 h-3.5 me-1 text-primary" />
                              {post.published_at ? new Date(post.published_at).toLocaleDateString(dateLocale) : ""}
                            </span>
                            {post.read_time && (
                              <span className="flex items-center text-primary font-semibold">
                                <Clock className="w-3.5 h-3.5 me-1" aria-hidden="true" />
                                {post.read_time}
                              </span>
                            )}
                          </div>

                          <h2 className="font-display font-bold text-lg md:text-xl text-foreground group-hover:text-primary transition-colors line-clamp-2">
                            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                          </h2>

                          <p className="text-muted text-xs leading-relaxed line-clamp-3">
                            {post.excerpt || post.summary}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-border flex items-center justify-between">
                          <span className="text-[11px] font-bold text-muted">{fmt(t.blog.by, { author: post.author?.full_name || fmt(t.blog.team, { store: "Cellou Store" }) })}</span>
                          <Link
                            href={`/blog/${post.slug}`}
                            className="inline-flex items-center text-xs font-extrabold uppercase tracking-wider text-primary group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform"
                          >
                            <span>{t.blog.readArticle}</span>
                            <ArrowRight className="w-4 h-4 ms-1 rtl:rotate-180" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
            <Pagination
              page={pager.page}
              pageCount={pager.pageCount}
              onPageChange={pager.setPage}
              scrollTargetId="articles"
              total={pager.total}
              from={pager.from}
              to={pager.to}
              itemLabel={t.pagination.articles}
            />
          </div>
        </section>

      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
