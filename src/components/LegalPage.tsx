import Link from "next/link";
import type { ReactNode } from "react";
import JsonLd from "@/components/JsonLd";
import type { LegacyPage } from "@/lib/legacy";
import { localHref, translate, type Lang } from "@/lib/i18n";

/*
 * The legal pages (algemene voorwaarden, gebruiksvoorwaarden,
 * privacyverklaring, cookiebeleid, verzoek toegang tot data), rewritten in
 * Nov 2026 for the website as it works now (handbuilt-routes.json): a
 * readable column, the date of the last change, links between them. In French:
 * the algemene voorwaarden and the privacyverklaring (src/app/fr/); change the
 * Dutch and the French page together.
 */

export const LEGAL_UPDATED = "25 november 2026";
/** Date of the Dutch version the French pages translate. */
export const LEGAL_UPDATED_FR = "25 novembre 2026";

export const COMPANY = {
  name: "BEHO comm.v.",
  trade: "Natuurhout",
  vat: "BE 0841.894.771",
};

export const LEGAL_LINKS = [
  { href: "/algemene-voorwaarden-van-beho-comm-v/", label: "Algemene voorwaarden" },
  { href: "/gebruiksvoorwaarden/", label: "Gebruiksvoorwaarden" },
  { href: "/privacyverklaring/", label: "Privacyverklaring" },
  { href: "/cookiebeleid-eu/", label: "Cookiebeleid" },
  { href: "/verzoek-toegang-tot-data/", label: "Verzoek toegang tot uw gegevens" },
];

/** Typography for the text: headings, paragraphs, lists, links. */
export const prose =
  "text-[16px] leading-7 text-ink/80 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:tracking-tight [&_h2]:text-ink [&_h3]:mt-6 [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-ink [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5 [&_a]:font-medium [&_a]:text-accent-deep [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-ink [&_strong]:font-semibold [&_strong]:text-ink [&_table]:mt-4 [&_table]:w-full [&_table]:text-sm [&_th]:border-b [&_th]:border-line [&_th]:py-2 [&_th]:pr-3 [&_th]:text-left [&_th]:font-semibold [&_th]:text-ink [&_td]:border-b [&_td]:border-line/70 [&_td]:py-2 [&_td]:pr-3 [&_td]:align-top";

export default function LegalPage({
  page,
  path = page?.pathname,
  lang = "nl",
  heading,
  intro,
  children,
}: {
  page?: LegacyPage;
  /** Dutch path; the French pages have no WordPress page. */
  path?: string;
  lang?: Lang;
  heading: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  const fr = lang === "fr";
  return (
    <div className="mx-auto w-full max-w-[52rem] px-4 py-10 sm:px-6 lg:py-14" data-legal-page={path}>
      {page?.structuredData && <JsonLd data={page.structuredData} />}
      <nav aria-label={fr ? "Fil d’Ariane" : "Kruimelpad"} className="text-sm text-ink/60">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href={localHref(lang, "/")} className="hover:text-accent-deep">{fr ? "Accueil" : "Home"}</Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="font-medium text-ink">{heading}</li>
        </ol>
      </nav>
      <h1 className="mt-6 font-display text-3xl font-bold tracking-tight sm:text-4xl">{heading}</h1>
      <p className="mt-2 text-sm text-ink/55">{fr ? `Dernière mise à jour\u00a0: ${LEGAL_UPDATED_FR}` : `Laatst bijgewerkt op ${LEGAL_UPDATED}`}</p>
      {fr && path && (
        <p className="mt-1 text-sm text-ink/55">
          Traduction de la <a href={path} hrefLang="nl" className="underline underline-offset-2 hover:text-accent-deep">version néerlandaise</a>.
        </p>
      )}
      {intro && <div className="mt-6 text-lg leading-8 text-ink/80">{intro}</div>}
      <div className={`mt-4 ${prose}`}>{children}</div>
      <aside className="mt-14 rounded-card border border-line bg-white p-5 sm:p-6">
        <p className="text-sm font-semibold text-ink">{fr ? "En savoir plus sur vos droits et nos conditions" : "Meer over uw rechten en onze afspraken"}</p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {LEGAL_LINKS.filter((link) => link.href !== path).map((link) => (
            <li key={link.href}>
              <Link href={localHref(lang, link.href)} className="font-medium text-accent-deep hover:text-ink">
                {translate(lang, link.label)}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-ink/65">
          {fr ? "Des questions\u00a0? Écrivez à" : "Vragen? Mail naar"} <a href="mailto:info@natuurhout.be" className="font-medium text-accent-deep underline underline-offset-2">info@natuurhout.be</a> {fr ? "ou appelez le" : "of bel"}{" "}
          <a href="tel:+3252558858" className="font-medium text-accent-deep underline underline-offset-2">052 55 88 58</a>.
        </p>
      </aside>
    </div>
  );
}

/** Who we are, for the top of each legal page. */
export function CompanyBlock({ lang = "nl" }: { lang?: Lang }) {
  const fr = lang === "fr";
  return (
    <p>
      <strong>{COMPANY.name}</strong> ({fr ? "nom commercial" : "handelsnaam"} {COMPANY.trade}), A. Van Der Moerenstraat 39, 9240 Zele, {fr ? "Belgique · TVA" : "België · btw"} {COMPANY.vat} ·{" "}
      <a href="mailto:info@natuurhout.be">info@natuurhout.be</a> · <a href="tel:+3252558858">052 55 88 58</a>
    </p>
  );
}
