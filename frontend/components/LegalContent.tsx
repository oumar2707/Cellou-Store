"use client";

import React from "react";
import { useI18n, fmt } from "./LanguageContext";
import { STORE } from "../utils/site";

type Section = { heading?: string; lines?: string[]; paragraphs?: string[]; list?: string[] };

/** Contenu traduit des pages légales (mentions légales, confidentialité). */
export default function LegalContent({ doc }: { doc: "mentions" | "privacy" }) {
  const { t } = useI18n();
  const page = t.legal[doc];
  const vars = {
    store: STORE.name,
    address: STORE.address,
    phone: STORE.phone,
    phone2: STORE.phoneSecondary,
    email: STORE.email,
  };

  return (
    <>
      <h1 className="text-3xl font-display font-extrabold text-foreground">{page.title}</h1>
      {(page.sections as Section[]).map((section, i) => (
        <React.Fragment key={i}>
          {section.heading && <h2>{section.heading}</h2>}
          {section.lines && (
            <p>
              {section.lines.map((line, j) => (
                <React.Fragment key={j}>
                  {j > 0 && <br />}
                  {fmt(line, vars)}
                </React.Fragment>
              ))}
            </p>
          )}
          {section.paragraphs?.map((text, j) => <p key={j}>{fmt(text, vars)}</p>)}
          {section.list && (
            <ul className="list-disc ps-5 space-y-1">
              {section.list.map((item, j) => (
                <li key={j}>{fmt(item, vars)}</li>
              ))}
            </ul>
          )}
        </React.Fragment>
      ))}
    </>
  );
}
