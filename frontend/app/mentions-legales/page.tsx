import type { Metadata } from "next";
import LegalPage from "../../components/LegalPage";
import LegalContent from "../../components/LegalContent";
import { STORE } from "../../utils/site";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: `Mentions légales du site ${STORE.name}.`,
  alternates: { canonical: "/mentions-legales" },
};

// Le texte (traduit en français, anglais et arabe) est dans i18n/*.ts, section « legal ».
export default function MentionsLegalesPage() {
  return (
    <LegalPage>
      <LegalContent doc="mentions" />
    </LegalPage>
  );
}
