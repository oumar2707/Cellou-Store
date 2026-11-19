"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MailCheck, AlertCircle, Loader2 } from "lucide-react";

import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import WhatsAppButton from "../../../components/WhatsAppButton";
import { API_BASE, useAuth } from "../../../components/AuthContext";
import { apiErrorMessage } from "../../../utils/errors";

function VerifierEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const { refreshUser } = useAuth();
  const [state, setState] = useState<"loading" | "success" | "error">(token ? "loading" : "error");
  const [message, setMessage] = useState<string>(token ? "" : "Lien de confirmation incomplet.");
  const sent = useRef(false);

  useEffect(() => {
    if (!token || sent.current) return;
    sent.current = true;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/auth/verify-email`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(apiErrorMessage(data.detail, "Lien de confirmation invalide ou expiré."));
        setState("success");
        setMessage(data.message || "Adresse e-mail confirmée avec succès.");
        await refreshUser();
      } catch (err: unknown) {
        setState("error");
        setMessage(err instanceof Error ? err.message : "Lien de confirmation invalide ou expiré.");
      }
    })();
  }, [token, refreshUser]);

  return (
    <>
      <Header />
      <main className="flex-grow pt-28 pb-20 bg-background text-foreground flex items-center justify-center min-h-[85vh]">
        <div className="max-w-md w-full mx-auto px-4">
          <div className="bg-card border border-border rounded-3xl p-8 shadow-xl text-center space-y-4">
            {state === "loading" && (
              <>
                <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto" />
                <p className="text-sm font-semibold">Confirmation de votre adresse e-mail…</p>
              </>
            )}
            {state === "success" && (
              <>
                <div className="w-12 h-12 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto">
                  <MailCheck className="w-6 h-6" />
                </div>
                <h1 className="text-xl font-display font-extrabold">Adresse confirmée</h1>
                <p className="text-sm text-muted">{message}</p>
                <Link href="/compte" className="inline-block text-xs font-bold text-primary hover:underline">
                  Accéder à mon espace client →
                </Link>
              </>
            )}
            {state === "error" && (
              <>
                <div className="w-12 h-12 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <h1 className="text-xl font-display font-extrabold">Confirmation impossible</h1>
                <p className="text-sm text-muted">{message}</p>
                <p className="text-xs text-muted">
                  Connectez-vous à votre espace client pour recevoir un nouveau lien.
                </p>
                <Link href="/compte" className="inline-block text-xs font-bold text-primary hover:underline">
                  Mon espace client →
                </Link>
              </>
            )}
          </div>
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}

export default function VerifierEmailPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center font-bold">Chargement...</div>}>
      <VerifierEmailContent />
    </React.Suspense>
  );
}
