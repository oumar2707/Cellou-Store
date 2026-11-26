"use client";

import { useEffect } from "react";
import { useToast } from "../ToastContext";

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

/**
 * Passerelle vers les notifications communes du site : les pages d'administration
 * gardent leur liste locale, chaque nouveau message est affiché avec le même design
 * (fermeture automatique, pause au survol) puis retiré de la liste locale.
 */
export default function AdminToast({ toasts, onDismiss }: AdminToastProps) {
  const toast = useToast();

  useEffect(() => {
    toasts.forEach((t) => {
      toast.show({ type: t.type, title: t.title, message: t.message });
      onDismiss(t.id);
    });
  }, [toasts, toast, onDismiss]);

  return null;
}
