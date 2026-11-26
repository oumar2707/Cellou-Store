import React from "react";
import Image from "next/image";

// Emblème CS détouré : C bleu marine en thème clair, C argenté en thème sombre
// et sur les fonds foncés (variant "light"). Logo complet : public/brand/logo.png.
export default function Logo({ variant = "default" }: { variant?: "default" | "light" }) {
  const onDark = variant === "light";
  const nameColor = onDark ? "text-white" : "text-secondary dark:text-white";
  const emblem = "w-11 h-11 object-contain";
  return (
    <span className="inline-flex items-center gap-2" aria-label="Cellou Store">
      {onDark ? (
        <Image src="/brand/logo-cs-dark.png" alt="" aria-hidden="true" width={44} height={44} loading="eager" className={emblem} />
      ) : (
        <>
          <Image src="/brand/logo-cs.png" alt="" aria-hidden="true" width={44} height={44} loading="eager" className={`${emblem} dark:hidden`} />
          <Image src="/brand/logo-cs-dark.png" alt="" aria-hidden="true" width={44} height={44} loading="eager" className={`${emblem} hidden dark:block`} />
        </>
      )}
      <span className="text-xl sm:text-2xl font-display font-extrabold tracking-tight leading-none">
        <span className={nameColor}>Cellou</span> <span className="text-primary">Store</span>
      </span>
    </span>
  );
}
