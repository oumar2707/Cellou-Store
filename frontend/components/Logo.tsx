import React from "react";
import Image from "next/image";

// Emblème CS (public/brand/logo-embleme.png) suivi du nom de la boutique.
// Le logo complet est dans public/brand/logo.png.
export default function Logo({ variant = "default" }: { variant?: "default" | "light" }) {
  const nameColor = variant === "light" ? "text-white" : "text-secondary dark:text-white";
  return (
    <span className="inline-flex items-center gap-2" aria-label="Cellou Store">
      <Image
        src="/brand/logo-embleme.png"
        alt=""
        aria-hidden="true"
        width={40}
        height={40}
        loading="eager"
        className="w-10 h-10 rounded-xl shadow-md shadow-primary/30"
      />
      <span className="text-xl sm:text-2xl font-display font-extrabold tracking-tight leading-none">
        <span className={nameColor}>Cellou</span> <span className="text-primary">Store</span>
      </span>
    </span>
  );
}
