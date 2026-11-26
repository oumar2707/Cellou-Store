import type { Metadata } from "next";
import LegalPage from "../../components/LegalPage";
import { STORE } from "../../utils/site";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: `Comment ${STORE.name} utilise et protège vos données personnelles.`,
  alternates: { canonical: "/confidentialite" },
};

export default function ConfidentialitePage() {
  return (
    <LegalPage title="Politique de confidentialité">
      <p>
        {STORE.name} s&apos;engage à protéger les informations que vous nous confiez. Cette page explique quelles données
        nous collectons, pourquoi, et comment exercer vos droits.
      </p>

      <h2>Données collectées</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li>Lors d&apos;une commande ou de la création d&apos;un compte : nom, e-mail, téléphone et adresse.</li>
        <li>Lors d&apos;un message ou d&apos;une demande de devis : les informations saisies dans le formulaire.</li>
        <li>Lors d&apos;un avis client : le nom affiché et votre commentaire.</li>
        <li>Inscription à la newsletter : votre adresse e-mail.</li>
      </ul>

      <h2>Utilisation</h2>
      <p>
        Ces données servent uniquement à traiter vos commandes et demandes, à vous recontacter et, si vous l&apos;avez
        demandé, à vous envoyer nos offres. Elles ne sont <strong>jamais vendues</strong> à des tiers.
      </p>

      <h2>Stockage dans votre navigateur</h2>
      <p>
        Le site enregistre dans votre navigateur votre panier, vos favoris, votre choix de thème (clair ou sombre) et,
        si vous êtes connecté, votre session. Aucun cookie publicitaire n&apos;est utilisé.
      </p>
      <p>
        Le plan d&apos;accès affiché sur le site est fourni par Google Maps, qui peut déposer ses propres cookies
        lorsque la carte se charge.
      </p>

      <h2>Sécurité</h2>
      <p>
        Les mots de passe sont chiffrés et ne sont jamais visibles, y compris par la boutique. Les échanges avec le site
        sont protégés.
      </p>

      <h2>Vos droits</h2>
      <p>
        Vous pouvez demander à consulter, corriger ou supprimer vos données, ou vous désinscrire de la newsletter, en
        écrivant à <strong>{STORE.email}</strong> ou en nous contactant au {STORE.phone}.
      </p>
    </LegalPage>
  );
}
