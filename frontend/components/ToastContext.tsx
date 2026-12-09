"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, AlertCircle, Info, X, ArrowRight } from "lucide-react";
import { useI18n } from "./LanguageContext";

// Notifications éphémères du site (boutique et administration).
// Elles se ferment seules, se mettent en pause au survol et se ferment au clic sur la croix.

export type ToastType = "success" | "error" | "info";

export type ToastOptions = {
  type?: ToastType;
  title: string;
  message?: string;
  image?: string;
  action?: { label: string; href: string };
  duration?: number;
};

type ToastItem = ToastOptions & { id: number; type: ToastType; duration: number };

type ToastApi = {
  show: (toast: ToastOptions) => number;
  success: (title: string, message?: string) => number;
  error: (title: string, message?: string) => number;
  info: (title: string, message?: string) => number;
  dismiss: (id: number) => void;
};

const DEFAULT_DURATION: Record<ToastType, number> = { success: 4000, info: 5000, error: 7000 };
const MAX_VISIBLE = 4;

const noop = () => 0;
const ToastContext = createContext<ToastApi>({ show: noop, success: noop, error: noop, info: noop, dismiss: () => {} });

let toastCounter = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const show = useCallback((options: ToastOptions) => {
    const type = options.type ?? "success";
    const id = ++toastCounter;
    const item: ToastItem = { ...options, id, type, duration: options.duration ?? DEFAULT_DURATION[type] };
    // Un même message affiché deux fois de suite remplace le précédent au lieu de s'empiler
    setToasts((prev) =>
      [...prev.filter((t) => !(t.title === item.title && t.message === item.message)), item].slice(-MAX_VISIBLE)
    );
    return id;
  }, []);

  const api = useMemo<ToastApi>(
    () => ({
      show,
      dismiss,
      success: (title, message) => show({ type: "success", title, message }),
      error: (title, message) => show({ type: "error", title, message }),
      info: (title, message) => show({ type: "info", title, message }),
    }),
    [show, dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

export function ToastViewport({ toasts, onDismiss }: { toasts: ToastItem[]; onDismiss: (id: number) => void }) {
  return (
    <div
      aria-live="polite"
      className="fixed z-[70] top-20 inset-x-3 sm:inset-x-auto sm:end-5 sm:w-[380px] flex flex-col gap-2.5 pointer-events-none"
    >
      {toasts.map((t) => (
        <ToastCard key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

const STYLES: Record<ToastType, { icon: React.ElementType; tint: string; bar: string }> = {
  success: { icon: CheckCircle2, tint: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400", bar: "bg-emerald-500" },
  error: { icon: AlertCircle, tint: "bg-red-500/12 text-red-600 dark:text-red-400", bar: "bg-red-500" },
  info: { icon: Info, tint: "bg-primary/12 text-primary", bar: "bg-primary" },
};

function ToastCard({ toast, onDismiss }: { toast: ToastItem; onDismiss: (id: number) => void }) {
  const { icon: Icon, tint, bar } = STYLES[toast.type];
  const [paused, setPaused] = useState(false);
  const { t } = useI18n();
  const remaining = useRef(toast.duration);
  const startedAt = useRef(0);

  // Minuteur qui se met en pause au survol et reprend là où il s'était arrêté
  useEffect(() => {
    if (paused) return;
    startedAt.current = Date.now();
    const timer = setTimeout(() => onDismiss(toast.id), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - startedAt.current;
    };
  }, [paused, toast.id, onDismiss]);

  return (
    <div
      role={toast.type === "error" ? "alert" : "status"}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="animate-toast-in pointer-events-auto relative overflow-hidden rounded-2xl border border-border bg-card/95 backdrop-blur-xl shadow-xl shadow-secondary/10 dark:shadow-black/40"
    >
      <div className="flex items-start gap-3 p-3.5 pe-10">
        {toast.image ? (
          <div className="relative w-11 h-11 shrink-0 rounded-xl overflow-hidden border border-border bg-background">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={toast.image} alt="" className="w-full h-full object-cover" />
            <span className={`absolute -bottom-px -right-px w-5 h-5 rounded-tl-lg flex items-center justify-center bg-card ${tint}`}>
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </div>
        ) : (
          <span className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center ${tint}`}>
            <Icon className="w-5 h-5" aria-hidden="true" />
          </span>
        )}

        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-sm font-bold text-foreground leading-snug">{toast.title}</p>
          {toast.message && <p className="text-xs text-muted mt-0.5 leading-relaxed break-words">{toast.message}</p>}
          {toast.action && (
            <Link
              href={toast.action.href}
              onClick={() => onDismiss(toast.id)}
              className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-hover"
            >
              {toast.action.label}
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label={t.toast.close}
        className="absolute top-2.5 end-2.5 p-1.5 rounded-lg text-muted hover:text-foreground hover:bg-foreground/5 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>

      {/* Barre de temps restant */}
      <span aria-hidden="true" className="absolute bottom-0 left-0 right-0 h-[3px] bg-foreground/5">
        <span
          className={`toast-progress block h-full ${bar}`}
          style={{ animationDuration: `${toast.duration}ms`, animationPlayState: paused ? "paused" : "running" }}
        />
      </span>
    </div>
  );
}
