"use client";

import React from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface AdminStatCardProps {
  title: string;
  value: string | number;
  change?: number; // percentage change e.g. +12.5 or -5.0
  periodLabel?: string;
  icon: React.ReactNode;
  colorClass?: string;
  loading?: boolean;
  onClick?: () => void;
}

export default function AdminStatCard({
  title,
  value,
  change,
  periodLabel = "par rapport au mois dernier",
  icon,
  colorClass = "bg-primary/10 border-primary/20",
  loading = false,
  onClick
}: AdminStatCardProps) {
  if (loading) {
    return (
      <div className="h-36 bg-card dark:bg-white/5 border border-border dark:border-white/5 rounded-2xl p-6 animate-pulse flex flex-col justify-between" />
    );
  }

  const isPositive = change !== undefined && change > 0;
  const isNegative = change !== undefined && change < 0;

  return (
    <div
      onClick={onClick}
      className={`p-6 rounded-2xl border bg-card dark:bg-white/5 hover:bg-foreground/10 dark:hover:bg-white/10 transition-all flex flex-col justify-between ${colorClass} ${
        onClick ? "cursor-pointer group" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-muted text-xs font-bold uppercase tracking-wider">{title}</span>
        <div className="p-2.5 rounded-xl bg-card dark:bg-white/5 group-hover:scale-105 transition-transform">
          {icon}
        </div>
      </div>

      <div className="mt-4 space-y-1">
        <div className="flex items-baseline justify-between">
          <span className="text-3xl font-extrabold font-display text-foreground">{value}</span>
          {change !== undefined && (
            <div
              className={`flex items-center space-x-1 text-xs font-bold px-2 py-0.5 rounded-full ${
                isPositive
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  : isNegative
                  ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                  : "bg-slate-500/10 text-muted"
              }`}
            >
              {isPositive ? (
                <TrendingUp className="w-3 h-3" />
              ) : isNegative ? (
                <TrendingDown className="w-3 h-3" />
              ) : (
                <Minus className="w-3 h-3" />
              )}
              <span>{change > 0 ? `+${change}%` : `${change}%`}</span>
            </div>
          )}
        </div>
        <span className="text-muted text-[11px] block">{periodLabel}</span>
      </div>
    </div>
  );
}
