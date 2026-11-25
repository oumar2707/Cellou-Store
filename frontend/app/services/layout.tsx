import { redirect } from "next/navigation";

/**
 * Cellou Store fait uniquement de la vente pour le moment : les pages
 * /services et /services/[slug] sont mises en pause et redirigent vers la boutique.
 * Leur code est conservé. Pour les réactiver, supprimez simplement ce fichier
 * (et remettez le lien « Services » dans components/Header.tsx).
 */
export default function ServicesLayout(): never {
  redirect("/boutique");
}
