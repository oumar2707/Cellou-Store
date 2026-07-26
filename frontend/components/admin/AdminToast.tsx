"use client";

import React, { useEffect } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "info";

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}

interface AdminToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export default function AdminToast({ toasts, onDismiss }: AdminToastProps) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col space-y-3 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onDismiss }: { toast: ToastMessage; onDismiss: (id: string) => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 4000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />,
    info: <Info className="w-5 h-5 text-sky-400 shrink-0" />
  };

  const borders = {
    success: "border-emerald-500/20 bg-emerald-950/80 text-emerald-100",
    error: "border-rose-500/20 bg-rose-950/80 text-rose-100",
    info: "border-sky-500/20 bg-sky-950/80 text-sky-100"
  };

  return (
    <div
      className={`pointer-events-auto flex items-start justify-between p-4 rounded-xl border backdrop-blur-md shadow-2xl transition-all animate-slide-up ${borders[toast.type]}`}
    >
      <div className="flex items-start space-x-3">
        {icons[toast.type]}
        <div>
          <h4 className="text-xs font-bold">{toast.title}</h4>
          {toast.message && <p className="text-[11px] opacity-80 mt-0.5">{toast.message}</p>}
        </div>
      </div>
      <button onClick={() => onDismiss(toast.id)} className="p-1 opacity-60 hover:opacity-100">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
