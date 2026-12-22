import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import LegalPage from "@/components/LegalPage";
import { siteUrl } from "@/lib/site";

/* The verzoek toegang tot data in French (src/app/(nl)/verzoek-toegang-tot-data/), part by part: change both together. Stays noindex. */
export const metadata: Metadata = {
  title: "Demande d’accès aux données | Natuurhout",
  description: "Consulter, corriger ou effacer les données que Natuurhout conserve à votre sujet\u00a0? Envoyez-nous un e-mail. C’est gratuit.",
  alternates: { canonical: `${siteUrl}/fr/mes-donnees/` },
  robots: { index: false, follow: false },
};

// The subject also in Dutch: it arrives in our own inbox.
const REQUESTS = [
  { label: "Consulter mes données", subject: "Demande : consulter mes données / Verzoek: inzage in mijn gegevens" },
  { label: "Corriger mes données", subject: "Demande : corriger mes données / Verzoek: mijn gegevens verbeteren" },
  { label: "Effacer mes données", subject: "Demande : effacer mes données / Verzoek: mijn gegevens wissen" },
];

const mailto = (subject: string) =>
  `mailto:info@natuurhout.be?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    "Bonjour Natuurhout,\n\nMon nom :\nMon adresse e-mail (celle de ma demande ou commande) :\nMa question :\n\n",
  )}`;

export default function FrenchDataRequest() {
  return (
    <LegalPage
      lang="fr"
      path="/verzoek-toegang-tot-data/"
      heading="Demande d’accès aux données"
      intro={
        <p>
          Vous voulez savoir quelles données Natuurhout conserve à votre sujet, ou vous voulez les faire corriger ou effacer&nbsp;? Envoyez-nous un
          e-mail&nbsp;; c’est gratuit.
        </p>
      }
    >
      <div className="mt-6 flex flex-wrap gap-3">
        {REQUESTS.map((request) => (
          <a
            key={request.subject}
            href={mailto(request.subject)}
            className="!inline-flex !items-center !gap-2 !rounded-full !border !border-brand/25 !bg-white !px-5 !py-2.5 !text-sm !font-semibold !text-ink !no-underline hover:!border-accent hover:!text-accent-deep"
          >
            <Mail aria-hidden className="h-4 w-4 text-accent" /> {request.label}
          </a>
        ))}
      </div>

      <h2>Comment ça marche</h2>
      <ol>
        <li>Écrivez à <a href="mailto:info@natuurhout.be">info@natuurhout.be</a>, de préférence depuis l’adresse e-mail utilisée pour votre demande ou commande.</li>
        <li>Dites-nous ce que vous souhaitez&nbsp;: consulter vos données, en recevoir une copie dans un fichier, les corriger, les effacer, en limiter le traitement ou vous y opposer.</li>
        <li>Si nous ne sommes pas certains que la demande vient de vous, nous vous demandons de le confirmer. Ainsi, nous ne donnons jamais vos données à quelqu’un d’autre.</li>
        <li>Nous répondons dans un délai d’un mois.</li>
      </ol>

      <h2>Bon à savoir</h2>
      <ul>
        <li>
          La loi nous oblige à conserver les factures pendant 10 ans (à partir du 1er janvier qui suit la date de la facture)&nbsp;; nous ne pouvons
          les effacer qu’après ce délai. Voir les <Link href="/fr/confidentialite/">durées de conservation dans notre déclaration de confidentialité</Link>.
        </li>
        <li>
          Vous retirez vous-même votre consentement aux cookies statistiques et marketing via «&nbsp;Paramètres des cookies&nbsp;» en bas de chaque
          page (voir notre <Link href="/fr/cookies/">politique de cookies</Link>).
        </li>
        <li>
          Vous lirez quelles données nous conservons et pourquoi dans notre <Link href="/fr/confidentialite/">déclaration de confidentialité</Link>.
        </li>
      </ul>
    </LegalPage>
  );
}
