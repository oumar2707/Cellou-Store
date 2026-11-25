"use client";

import { API_BASE_URL } from "../utils/config";
import React, { useState, useRef, useEffect } from "react";
import { useSiteSettings } from "./SiteSettingsContext";
import { STORE } from "../utils/site";
import { Bot, X, Send, Sparkles, ShoppingBag, ChevronRight, Loader2 } from "lucide-react";
import Link from "next/link";

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  suggestions?: string[];
  products?: Array<{ id: number; name: string; slug: string; price: number }>;
  timestamp: string;
}

let messageCounter = 0;
const messageId = (prefix: string) => `${prefix}_${++messageCounter}`;

export default function ChatAssistant() {
  const site = useSiteSettings();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      sender: "ai",
      text: "Bonjour et bienvenue chez **Cellou Store** 👋\n\nJe suis l'assistant de la boutique. Posez-moi vos questions sur nos smartphones, ordinateurs et accessoires, nos prix, le paiement ou l'adresse de la boutique à Labé.",
      suggestions: [
        "Quels sont vos smartphones en stock ?",
        "Où se trouve la boutique ?",
        "Comment payer par Orange Money ?",
        "Avez-vous des codes promo ?"
      ],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (customText?: string) => {
    const textToSend = (customText || input).trim();
    if (!textToSend || loading) return;

    const userMsg: Message = {
      id: messageId("user"),
      sender: "user",
      text: textToSend,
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
          suggestions: data.suggestions,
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
        text: `Désolé, je n'arrive pas à me connecter pour le moment. Écrivez-nous directement sur WhatsApp au **${site.phone}** ou au **${site.phoneSecondary}** !`,
        suggestions: ["Contacter sur WhatsApp", "Où se trouve la boutique ?"],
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
      {/* Floating Trigger Button (Right side, right above WhatsApp button) */}
      <div className="fixed bottom-24 right-6 z-50">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="group relative flex items-center justify-center w-14 h-14 bg-gradient-to-r from-primary via-blue-600 to-indigo-600 text-white rounded-full shadow-2xl hover:scale-110 hover:-translate-y-1 transition-all duration-300 active:scale-95 border-2 border-white/30 focus:outline-none focus:ring-4 focus:ring-primary/40"
            aria-label="Ouvrir l'assistant Cellou Store"
          >
            {/* Pulse Ring */}
            <span className="absolute inset-0 rounded-full bg-primary opacity-40 animate-ping group-hover:hidden"></span>
            
            {/* Icon */}
            <Bot className="w-7 h-7 relative z-10 animate-pulse" />
            
            {/* Online Green Badge */}
            <span className="absolute top-0 right-0 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-white"></span>
            </span>

            {/* Tooltip on Hover */}
            <span className="absolute right-16 bg-secondary text-white text-xs font-bold px-3 py-1.5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap shadow-xl border border-white/10 flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Assistant Cellou Store</span>
            </span>
          </button>
        )}
      </div>

      {/* Chatbox Window Modal (Right aligned) */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[420px] max-h-[600px] h-[85vh] bg-card/95 backdrop-blur-2xl border border-primary/30 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 duration-300">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-secondary via-slate-900 to-blue-950 text-white p-4 flex items-center justify-between border-b border-white/10 shrink-0">
            <div className="flex items-center space-x-3">
              <div className="relative w-10 h-10 rounded-2xl bg-primary/30 border border-primary/50 flex items-center justify-center shadow-inner">
                <Bot className="w-6 h-6 text-primary-light" />
                <Sparkles className="w-3 h-3 text-amber-300 absolute top-0.5 right-0.5" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="font-extrabold text-sm tracking-tight text-white">Assistant Cellou Store</h3>
                  <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    En ligne
                  </span>
                </div>
                <p className="text-[11px] text-gray-300">{STORE.slogan}</p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Fermer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs leading-relaxed bg-slate-50/50 dark:bg-background/40">
            {messages.map((msg) => (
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
                        ? "bg-primary text-white rounded-br-none font-semibold"
                        : "bg-card border border-border text-foreground rounded-bl-none"
                    }`}
                  >
                    <p className="whitespace-pre-line">{renderFormattedText(msg.text)}</p>

                    {/* Matched Product Cards */}
                    {msg.products && msg.products.length > 0 && (
                      <div className="mt-3 space-y-2 border-t border-border/60 pt-2.5">
                        <span className="text-[10px] font-bold uppercase text-primary tracking-wider block">
                          Produits suggérés :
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
                  <div className="mt-2.5 ml-9 flex flex-wrap gap-1.5 max-w-[85%]">
                    {msg.suggestions.map((chip, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSend(chip)}
                        className="text-[11px] font-semibold bg-background hover:bg-primary hover:text-white text-muted border border-border rounded-full px-3 py-1 transition-all duration-200 shadow-xs flex items-center space-x-1"
                      >
                        <span>{chip}</span>
                        <ChevronRight className="w-3 h-3 opacity-60" />
                      </button>
                    ))}
                  </div>
                )}

                <span className="text-[9px] text-muted mt-1 px-1">{msg.timestamp}</span>
              </div>
            ))}

            {loading && (
              <div className="flex items-center space-x-2 text-muted text-xs pl-2 animate-pulse">
                <div className="w-7 h-7 rounded-xl bg-primary/20 text-primary flex items-center justify-center">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
                <span>L&apos;assistant écrit...</span>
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
              placeholder="Posez votre question (ex: livraison à Labé, Orange Money...)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 px-4 py-2.5 bg-background border border-border rounded-xl text-xs font-semibold focus:ring-2 focus:ring-primary outline-none text-foreground placeholder:text-muted"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="bg-primary hover:bg-primary-hover disabled:opacity-50 text-white p-2.5 rounded-xl shadow-md shadow-primary/20 transition-all shrink-0"
              aria-label="Envoyer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
