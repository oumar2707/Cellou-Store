import type { Metadata } from "next";
import LegalPage from "../../components/LegalPage";
import LegalContent from "../../components/LegalContent";
import { STORE } from "../../utils/site";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: `Comment ${STORE.name} utilise et protège vos données personnelles.`,
  alternates: { canonical: "/confidentialite" },
};

// Le texte (traduit en français, anglais et arabe) est dans i18n/*.ts, section « legal ».
export default function ConfidentialitePage() {
  return (
    <LegalPage>
      <LegalContent doc="privacy" />
    </LegalPage>
  );
}
