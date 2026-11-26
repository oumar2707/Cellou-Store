"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

type PasswordInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  /** Couleur du bouton œil sur un fond sombre (page de connexion de l'admin) */
  tone?: "default" | "dark";
};

// Champ mot de passe avec un bouton œil pour afficher ou masquer la saisie.
export default function PasswordInput({ className = "", tone = "default", ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const eyeColor =
    tone === "dark" ? "text-slate-500 hover:text-slate-200" : "text-muted hover:text-foreground";

  return (
    <div className="relative">
      <input {...props} type={visible ? "text" : "password"} className={`${className} pr-11`} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        aria-pressed={visible}
        title={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        className={`absolute right-1.5 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${eyeColor}`}
      >
        {visible ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
      </button>
    </div>
  );
}
