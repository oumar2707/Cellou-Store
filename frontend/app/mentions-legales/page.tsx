import type { Metadata } from "next";
import LegalPage from "../../components/LegalPage";
import { STORE } from "../../utils/site";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: `Mentions légales du site ${STORE.name}.`,
  alternates: { canonical: "/mentions-legales" },
};

/*
 * À COMPLÉTER par le propriétaire de la boutique avant la mise en ligne :
 * les champs marqués « à compléter » ne peuvent pas être devinés.
 */
export default function MentionsLegalesPage() {
  return (
    <LegalPage title="Mentions légales">
      <h2>Éditeur du site</h2>
      <p>
        <strong>{STORE.name}</strong>, boutique de produits high-tech.<br />
        Adresse : {STORE.address}<br />
        Téléphone : {STORE.phone} / {STORE.phoneSecondary}<br />
        E-mail : {STORE.email}<br />
        Responsable de la publication : <em>à compléter</em><br />
        Immatriculation (RCCM / NIF) : <em>à compléter</em>
      </p>

      <h2>Hébergement</h2>
      <p>
        Le site est hébergé par des prestataires techniques tiers (hébergement du site web, de l&apos;API et de la base de
        données). Leurs coordonnées sont disponibles sur simple demande à l&apos;adresse e-mail ci-dessus.
      </p>

      <h2>Propriété intellectuelle</h2>
      <p>
        Les textes, logos et éléments graphiques du site sont la propriété de {STORE.name}, sauf mention contraire. Les
        marques et photos de produits appartiennent à leurs propriétaires respectifs.
      </p>

      <h2>Prix et disponibilité</h2>
      <p>
        Les prix sont indiqués en francs guinéens (GNF). Les disponibilités affichées sont données à titre indicatif et
        confirmées par la boutique lors de la validation de votre commande.
      </p>

      <h2>Contact</h2>
      <p>Pour toute question, contactez-nous par téléphone, par WhatsApp ou par e-mail aux coordonnées ci-dessus.</p>
    </LegalPage>
  );
}
