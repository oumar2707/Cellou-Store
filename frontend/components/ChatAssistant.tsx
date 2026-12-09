"use client";

import { API_BASE_URL } from "../utils/config";
import React, { useState, useRef, useEffect } from "react";
import { useSiteSettings } from "./SiteSettingsContext";
import { Bot, X, Send, Sparkles, ShoppingBag, ChevronRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { useI18n, fmt } from "./LanguageContext";
import fr from "../i18n/fr";

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  /** label : texte affiché ; query : question envoyée à l'assistant (qui comprend le français) */
  suggestions?: { label: string; query: string }[];
  products?: Array<{ id: number; name: string; slug: string; price: number }>;
  timestamp: string;
}

let messageCounter = 0;
const messageId = (prefix: string) => `${prefix}_${++messageCounter}`;

export default function ChatAssistant() {
  const site = useSiteSettings();
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [welcomeTime] = useState(() => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));

  // Message d'accueil recalculé à chaque changement de langue
  const welcome: Message = {
    id: "welcome",
    sender: "ai",
    text: t.chat.welcome,
    suggestions: t.chat.suggestions.map((label, i) => ({ label, query: fr.chat.suggestions[i] })),
    timestamp: welcomeTime,
  };
  const allMessages = [welcome, ...messages];

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // displayText : libellé traduit affiché dans la bulle, customText : question envoyée
  const handleSend = async (customText?: string, displayText?: string) => {
    const textToSend = (customText || input).trim();
    if (!textToSend || loading) return;

    const userMsg: Message = {
      id: messageId("user"),
      sender: "user",
      text: displayText || textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInput("");
    setLoading(true);

    try {
      const API_BASE = API_BASE_URL;
      const res = await fetch(`${API_BASE}/assistant/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: textToSend })
      });

      if (res.ok) {
        const data = await res.json();
        const aiMsg: Message = {
          id: messageId("ai"),
          sender: "ai",
          text: data.reply,
          suggestions: (data.suggestions || []).map((s: string) => ({ label: s, query: s })),
          products: data.products,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        throw new Error("Réponse de l'assistant indisponible");
      }
    } catch {
      const fallbackMsg: Message = {
        id: messageId("ai_err"),
        sender: "ai",
        text: fmt(t.chat.offline, { phone: site.phone, phone2: site.phoneSecondary }),
        suggestions: t.chat.offlineSuggestions.map((label, i) => ({ label, query: fr.chat.offlineSuggestions[i] })),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  const renderFormattedText = (text: string) => {
    // Bold parsing regex **text**
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={index} className="font-extrabold text-foreground">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <>
      {/* Bouton flottant, au-dessus de celui de WhatsApp : immobile au repos, animé au survol */}
      <div className="fixed bottom-20 end-4 sm:bottom-24 sm:end-6 z-50">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="group relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 bg-linear-to-br from-primary to-indigo-600 text-white rounded-full shadow-lg shadow-black/20 ring-1 ring-white/20 transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/40 active:translate-y-0 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/40"
            aria-label={t.chat.open}
          >
            <Bot className="w-6 h-6 sm:w-7 sm:h-7 transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-6" />

            {/* Assistant disponible */}
            <span aria-hidden="true" className="absolute top-0.5 end-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-card" />

            {/* Info-bulle qui glisse au survol */}
            <span
              aria-hidden="true"
              className="hidden sm:flex absolute end-full me-3 items-center gap-1.5 whitespace-nowrap rounded-xl bg-secondary px-3 py-1.5 text-xs font-bold text-white shadow-lg opacity-0 translate-x-2 transition-all duration-300 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              {t.chat.name}
            </span>
          </button>
        )}
      </div>

      {/* Chatbox Window Modal (Right aligned) */}
      {isOpen && (
        <div className="fixed bottom-4 end-4 sm:end-6 z-50 w-[calc(100vw-2rem)] sm:w-[420px] max-h-[600px] h-[85vh] bg-card/95 backdrop-blur-2xl border border-primary/30 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-rise-in">
          
          {/* Header */}
          <div className="bg-gradient-to-r rtl:bg-gradient-to-l from-secondary via-slate-900 to-blue-950 text-white p-4 flex items-center justify-between border-b border-white/10 shrink-0">
            <div className="flex items-center space-x-3">
              <div className="relative w-10 h-10 rounded-2xl bg-primary/30 border border-primary/50 flex items-center justify-center shadow-inner">
                <Bot className="w-6 h-6 text-primary-light" />
                <Sparkles className="w-3 h-3 text-amber-300 absolute top-0.5 right-0.5" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="font-extrabold text-sm tracking-tight text-white">{t.chat.name}</h3>
                  <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {t.chat.online}
                  </span>
                </div>
                <p className="text-[11px] text-gray-300">{t.store.slogan}</p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
              aria-label={t.chat.close}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs leading-relaxed bg-slate-50/50 dark:bg-background/40">
            {allMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
              >
                <div className="flex items-end space-x-2 max-w-[85%]">
                  {msg.sender === "ai" && (
                    <div className="w-7 h-7 rounded-xl bg-primary text-white flex items-center justify-center shrink-0 mb-1 shadow-sm">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`p-3.5 rounded-2xl shadow-sm ${
                      msg.sender === "user"
                        ? "bg-primary text-white rounded-ee-none font-semibold"
                        : "bg-card border border-border text-foreground rounded-es-none"
                    }`}
                  >
                    <p className="whitespace-pre-line">{renderFormattedText(msg.text)}</p>

                    {/* Matched Product Cards */}
                    {msg.products && msg.products.length > 0 && (
                      <div className="mt-3 space-y-2 border-t border-border/60 pt-2.5">
                        <span className="text-[10px] font-bold uppercase text-primary tracking-wider block">
                          {t.chat.suggestedProducts}
                        </span>
                        {msg.products.map((p) => (
                          <Link
                            key={p.id}
                            href={`/boutique/${p.slug}`}
                            onClick={() => setIsOpen(false)}
                            className="flex items-center justify-between p-2 rounded-xl bg-background border border-border hover:border-primary transition-all group"
                          >
                            <div className="flex items-center space-x-2">
                              <ShoppingBag className="w-3.5 h-3.5 text-primary" />
                              <span className="font-bold text-foreground line-clamp-1">{p.name}</span>
                            </div>
                            <span className="text-primary font-black shrink-0">{p.price.toLocaleString()} GNF</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Suggestions Chips */}
                {msg.suggestions && msg.suggestions.length > 0 && msg.sender === "ai" && (
                  <div className="mt-2.5 ms-9 flex flex-wrap gap-1.5 max-w-[85%]">
                    {msg.suggestions.map((chip, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSend(chip.query, chip.label)}
                        className="text-[11px] font-semibold bg-background hover:bg-primary hover:text-white text-muted border border-border rounded-full px-3 py-1 transition-all duration-200 shadow-xs flex items-center space-x-1"
                      >
                        <span>{chip.label}</span>
                        <ChevronRight className="w-3 h-3 opacity-60 rtl:rotate-180" />
                      </button>
                    ))}
                  </div>
                )}

                <span className="text-[9px] text-muted mt-1 px-1">{msg.timestamp}</span>
              </div>
            ))}

            {loading && (
              <div className="flex items-center space-x-2 text-muted text-xs ps-2 animate-pulse">
                <div className="w-7 h-7 rounded-xl bg-primary/20 text-primary flex items-center justify-center">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
                <span>{t.chat.typing}</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Footer Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-card border-t border-border flex items-center space-x-2 shrink-0"
          >
            <input
              type="text"
              placeholder={t.chat.placeholder}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 px-4 py-2.5 bg-background border border-border rounded-xl text-xs font-semibold focus:ring-2 focus:ring-primary outline-none text-foreground placeholder:text-muted"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="bg-primary hover:bg-primary-hover disabled:opacity-50 text-white p-2.5 rounded-xl shadow-md shadow-primary/20 transition-all shrink-0"
              aria-label={t.chat.send}
            >
              <Send className="w-4 h-4 rtl:-scale-x-100" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
