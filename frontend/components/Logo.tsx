import React from "react";

// Logo texte, à remplacer par public/brand/logo.svg quand il sera prêt.
export default function Logo({ variant = "default" }: { variant?: "default" | "light" }) {
  const nameColor = variant === "light" ? "text-white" : "text-secondary dark:text-white";
  return (
    <span className="inline-flex items-center gap-2" aria-label="Cellou Store">
      <span
        aria-hidden="true"
        className="w-9 h-9 rounded-xl bg-primary text-white font-display font-extrabold text-sm flex items-center justify-center shadow-md shadow-primary/30"
      >
        CS
      </span>
      <span className="text-xl sm:text-2xl font-display font-extrabold tracking-tight leading-none">
        <span className={nameColor}>Cellou</span> <span className="text-primary">Store</span>
      </span>
    </span>
  );
}
