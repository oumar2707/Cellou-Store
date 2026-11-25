"use client";

import React, { useEffect, useState } from "react";
import { Star, CheckCircle2, AlertCircle } from "lucide-react";
import { API_BASE_URL } from "../utils/config";
import { getProductReviews } from "../utils/api";
import { apiErrorMessage } from "../utils/errors";

type Review = {
  id: number;
  client_name: string;
  rating: number;
  comment: string;
  admin_reply?: string | null;
  created_at?: string;
};

function Stars({ value, size = "w-4 h-4" }: { value: number; size?: string }) {
  return (
    <span className="inline-flex" aria-label={`${value} sur 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          aria-hidden="true"
          className={`${size} ${i <= Math.round(value) ? "text-amber-400 fill-amber-400" : "text-border"}`}
        />
      ))}
    </span>
  );
}

export default function ProductReviews({ productId, productName }: { productId: number; productName: string }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    getProductReviews(productId).then((data) => setReviews(Array.isArray(data) ? data : []));
  }, [productId]);

  const average = reviews.length ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("Indiquez votre nom (2 caractères minimum).");
    if (comment.trim().length < 5) return setError("Votre avis doit contenir au moins 5 caractères.");
    setStatus("sending");
    try {
      const res = await fetch(`${API_BASE_URL}/reviews/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: productId, client_name: name.trim(), rating, comment: comment.trim() }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(apiErrorMessage(data.detail, "Impossible d'envoyer votre avis."));
      }
      setStatus("sent");
      setName("");
      setComment("");
      setRating(5);
    } catch (err: unknown) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Impossible d'envoyer votre avis.");
    }
  };

  return (
    <section className="mb-16" aria-labelledby="avis-titre">
      <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-border mb-6">
        <h2 id="avis-titre" className="text-xl font-bold font-display">Avis clients</h2>
        {reviews.length > 0 && (
          <p className="flex items-center gap-2 text-sm text-muted">
            <Stars value={average} />
            <span>
              {average.toFixed(1)} / 5 · {reviews.length} avis
            </span>
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <p className="text-sm text-muted">Aucun avis pour le moment. Soyez le premier à donner votre avis !</p>
          ) : (
            reviews.map((r) => (
              <article key={r.id} className="bg-card border border-border rounded-2xl p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-sm">{r.client_name}</p>
                  <Stars value={r.rating} size="w-3.5 h-3.5" />
                </div>
                <p className="text-sm text-muted leading-relaxed whitespace-pre-line">{r.comment}</p>
                {r.admin_reply && (
                  <p className="text-xs bg-primary/5 border-l-2 border-primary rounded-r-lg px-3 py-2">
                    <strong>Réponse de la boutique :</strong> {r.admin_reply}
                  </p>
                )}
              </article>
            ))
          )}
        </div>

        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-5 space-y-4" noValidate>
          <h3 className="font-bold text-sm">Donner votre avis sur « {productName} »</h3>

          <div className="space-y-1.5">
            <label htmlFor="review-name" className="block text-xs font-bold">Votre nom</label>
            <input
              id="review-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              autoComplete="name"
              className="w-full bg-background border border-border rounded-xl px-4 py-3 text-base sm:text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          <fieldset className="space-y-1.5">
            <legend className="block text-xs font-bold">Votre note</legend>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setRating(i)}
                  aria-label={`${i} étoile${i > 1 ? "s" : ""}`}
                  aria-pressed={rating === i}
                  className="p-1.5 rounded-lg hover:bg-foreground/5"
                >
                  <Star className={`w-6 h-6 ${i <= rating ? "text-amber-400 fill-amber-400" : "text-border"}`} aria-hidden="true" />
                </button>
              ))}
            </div>
          </fieldset>

          <div className="space-y-1.5">
            <label htmlFor="review-comment" className="block text-xs font-bold">Votre avis</label>
            <textarea
              id="review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              maxLength={2000}
              className="w-full bg-background border border-border rounded-xl px-4 py-3 text-base sm:text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          {error && (
            <p role="alert" className="flex items-center gap-2 text-xs text-red-500 font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}
          {status === "sent" && (
            <p role="status" className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              Merci ! Votre avis sera publié après validation par la boutique.
            </p>
          )}

          <button
            type="submit"
            disabled={status === "sending"}
            className="w-full bg-primary hover:bg-primary-hover text-white py-3 rounded-xl font-bold text-sm disabled:opacity-60"
          >
            {status === "sending" ? "Envoi..." : "Publier mon avis"}
          </button>
        </form>
      </div>
    </section>
  );
}
