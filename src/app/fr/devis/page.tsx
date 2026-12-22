import type { Metadata } from "next";
import { Clock, MessageCircle } from "lucide-react";
import FenceCalculator from "@/components/FenceCalculator";
import FreeQuoteForm from "@/components/quote/FreeQuoteForm";
import QuoteChooser from "@/components/quote/QuoteChooser";
import { WhatsAppIcon } from "@/components/WhatsApp";
import { calculatorData } from "@/lib/calculator";
import { EMAIL, whatsAppHref } from "@/lib/contact";
import { siteUrl } from "@/lib/site";

const TITLE = "Demander un devis | Natuurhout";
const DESCRIPTION = "Demandez un devis pour votre clôture, portillon ou commande sur mesure\u00a0: avec le calculateur ou en décrivant votre projet. Réponse en français par e-mail.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${siteUrl}/fr/devis/` },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${siteUrl}/fr/devis/`, locale: "fr_BE", type: "website" },
};

const promises = [
  { icon: MessageCircle, text: "Personnel et sans engagement" },
  { icon: Clock, text: "Réponse dès que possible" },
];

export default function FrenchQuote() {
  return (
    <div className="mx-auto w-full max-w-[80rem] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="max-w-3xl">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-deep">
            <span aria-hidden className="h-px w-8 bg-accent" />
            Devis
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">Demander un devis</h1>
          <p className="mt-5 leading-relaxed text-ink/75">
            Pour une clôture, calculez vous-même un prix indicatif avec notre calculateur et demandez votre devis à la dernière étape. Vous cherchez autre
            chose ou du sur mesure&nbsp;? Décrivez-le dans le formulaire libre. Nous vous envoyons un devis dès que possible.
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-ink/75">
            {promises.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon aria-hidden className="h-4 w-4 text-accent" />
                {text}
              </li>
            ))}
          </ul>
        </div>
        {/* By mail first: that is how Natuurhout prefers to answer in French (Xander, Dec 2026). */}
        <div className="rounded-card border border-line bg-white p-5 text-sm">
          <p className="font-semibold text-ink">Vous préférez nous écrire&nbsp;?</p>
          <a href={EMAIL.href} className="mt-2 block font-semibold text-accent-deep hover:text-ink">
            {EMAIL.label}
          </a>
          <a href={whatsAppHref("fr")} target="_blank" rel="noopener noreferrer" className="mt-1 flex items-center gap-2 font-semibold text-[#128c43] hover:text-ink">
            <WhatsAppIcon className="h-4 w-4" /> WhatsApp
          </a>
        </div>
      </div>

      <div className="mt-10">
        <QuoteChooser calculator={<FenceCalculator data={calculatorData()} />} form={<FreeQuoteForm />} />
      </div>
    </div>
  );
}
