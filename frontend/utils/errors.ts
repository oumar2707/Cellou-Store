/**
 * Transforme le champ `detail` d'une erreur FastAPI en message lisible.
 * Les erreurs de validation (422) renvoient une liste d'objets, pas une chaîne.
 */
export function apiErrorMessage(detail: unknown, fallback: string): string {
  if (typeof detail === "string" && detail) return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0] as { loc?: unknown[]; msg?: string; type?: string; ctx?: { min_length?: number } };
    const field = Array.isArray(first.loc) ? String(first.loc[first.loc.length - 1]) : "";
    if (first.type === "string_too_short" && field.includes("password")) {
      return `Le mot de passe doit contenir au moins ${first.ctx?.min_length ?? 8} caractères.`;
    }
    if (field === "email" || field.endsWith("_email")) return "Adresse e-mail invalide.";
    return first.msg ? `${field ? field + " : " : ""}${first.msg}` : fallback;
  }
  return fallback;
}
