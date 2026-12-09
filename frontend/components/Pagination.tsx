"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n, fmt } from "./LanguageContext";

/**
 * Découpe une liste en pages. Revient à la page 1 quand `resetKey` change
 * (nouveau filtre, nouvelle recherche...).
 */
export function usePagination<T>(items: T[], pageSize: number, resetKey?: unknown) {
  const [page, setPage] = useState(1);
  const [lastKey, setLastKey] = useState(resetKey);
  if (lastKey !== resetKey) {
    setLastKey(resetKey);
    setPage(1);
  }
  return paginate(items, pageSize, page, setPage);
}

export function paginate<T>(items: T[], pageSize: number, page: number, setPage: (p: number) => void) {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), pageCount);
  const start = (current - 1) * pageSize;
  return {
    page: current,
    setPage,
    pageCount,
    total: items.length,
    from: items.length === 0 ? 0 : start + 1,
    to: Math.min(start + pageSize, items.length),
    pageItems: items.slice(start, start + pageSize),
  };
}

/**
 * Rangée d'onglets défilante (mobile) : garde l'élément actif ([aria-current] ou
 * [data-active]) centré horizontalement, sans faire défiler la page.
 */
export function useCenterActive<T extends HTMLElement>(dep: unknown) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const row = ref.current;
    const active = row?.querySelector<HTMLElement>('[aria-current="page"], [data-active="true"]');
    if (!row || !active || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: active.offsetLeft - row.clientWidth / 2 + active.offsetWidth / 2, behavior: "smooth" });
  }, [dep]);
  return ref;
}

/** Numéros affichés : 1 … 4 5 6 … 12 */
function pageNumbers(page: number, pageCount: number): (number | "…")[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const pages: (number | "…")[] = [1];
  const from = Math.max(2, page - 1);
  const to = Math.min(pageCount - 1, page + 1);
  if (from > 2) pages.push("…");
  for (let p = from; p <= to; p++) pages.push(p);
  if (to < pageCount - 1) pages.push("…");
  pages.push(pageCount);
  return pages;
}

type PaginationProps = {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  /** id de l'élément à remonter après un changement de page (le haut de la liste) */
  scrollTargetId?: string;
  total?: number;
  from?: number;
  to?: number;
  itemLabel?: string;
  className?: string;
};

export default function Pagination({
  page,
  pageCount,
  onPageChange,
  scrollTargetId,
  total,
  from,
  to,
  itemLabel,
  className = "",
}: PaginationProps) {
  const { t } = useI18n();
  if (pageCount <= 1) return null;

  const go = (p: number) => {
    if (p < 1 || p > pageCount || p === page) return;
    onPageChange(p);
    if (scrollTargetId) {
      const target = document.getElementById(scrollTargetId);
      if (target) {
        const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
      }
    }
  };

  const arrow =
    "inline-flex items-center justify-center gap-1 h-10 px-3 rounded-xl border border-border bg-card text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-40 disabled:pointer-events-none";

  return (
    <nav aria-label={t.pagination.nav} className={`mt-10 flex flex-col items-center gap-3 ${className}`}>
      <div className="flex items-center gap-1.5">
        <button type="button" onClick={() => go(page - 1)} disabled={page === 1} className={arrow} aria-label={t.pagination.previousAria}>
          <ChevronLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          <span className="hidden sm:inline">{t.pagination.previous}</span>
        </button>

        {/* Sur mobile : « 2 / 5 » ; sur ordinateur : tous les numéros */}
        <span className="sm:hidden px-3 text-sm font-bold text-foreground tabular-nums">
          {page} / {pageCount}
        </span>
        <ul className="hidden sm:flex items-center gap-1.5">
          {pageNumbers(page, pageCount).map((p, i) =>
            p === "…" ? (
              <li key={`gap-${i}`} aria-hidden="true" className="w-8 text-center text-muted">…</li>
            ) : (
              <li key={p}>
                <button
                  type="button"
                  onClick={() => go(p)}
                  aria-label={fmt(t.pagination.page, { n: p })}
                  aria-current={p === page ? "page" : undefined}
                  className={`w-10 h-10 rounded-xl text-sm font-bold tabular-nums transition-colors ${
                    p === page
                      ? "bg-primary text-white shadow-md shadow-primary/25"
                      : "border border-border bg-card text-foreground hover:border-primary hover:text-primary"
                  }`}
                >
                  {p}
                </button>
              </li>
            )
          )}
        </ul>

        <button type="button" onClick={() => go(page + 1)} disabled={page === pageCount} className={arrow} aria-label={t.pagination.nextAria}>
          <span className="hidden sm:inline">{t.pagination.next}</span>
          <ChevronRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
        </button>
      </div>

      {total !== undefined && from !== undefined && to !== undefined && (
        <p className="text-xs text-muted tabular-nums">
          {fmt(t.pagination.range, { from, to, total, label: itemLabel ?? t.pagination.products })}
        </p>
      )}
    </nav>
  );
}
