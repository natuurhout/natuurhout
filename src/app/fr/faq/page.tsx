import type { Metadata } from "next";
import Link from "next/link";
import Faq, { type FaqItem } from "@/components/Faq";
import SectionHeading from "@/components/SectionHeading";
import { EMAIL, PHONE } from "@/lib/contact";
import { siteUrl } from "@/lib/site";

const TITLE = "Questions fréquentes (FAQ) | Natuurhout";
const DESCRIPTION = "Livraison, retrait à Zele, paiement, sur mesure et pose\u00a0: les réponses aux questions fréquentes sur les produits de Natuurhout.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${siteUrl}/fr/faq/` },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${siteUrl}/fr/faq/`, locale: "fr_BE", type: "website" },
};

const link = "font-semibold text-accent-deep underline underline-offset-2 hover:text-ink";

// The questions of /veelgesteldevragen/, in French.
const FAQS: FaqItem[] = [
  {
    q: "Quelle est la différence entre les ganivelles en châtaignier, en robinier et en noisetier\u00a0?",
    text: "La grande différence est la durabilité. Sans contact avec le sol, une clôture en noisetier dure en moyenne 10 ans. En châtaignier, c’est en moyenne 15 à 25 ans et en robinier, plus de 25 ans. Les lattes en noisetier et en robinier sont un peu plus droites que celles en châtaignier, mais dans l’ensemble, ces clôtures se ressemblent.",
  },
  {
    q: "Livrez-vous les marchandises\u00a0?",
    text: "Oui, nous livrons dans toute la Belgique, en général rapidement. Demandez-nous les conditions. Les frais de livraison dépendent du lieu\u00a0; pour les commandes plus importantes, nous pouvons livrer à un tarif réduit.",
  },
  {
    q: "Puis-je retirer les articles moi-même\u00a0?",
    text: "Oui, le retrait est toujours possible. Prévenez-nous à l’avance par e-mail, message ou téléphone, car nous sommes parfois en livraison ou en pose à d’autres adresses.",
  },
  {
    q: "Puis-je payer lors du retrait\u00a0?",
    text: "Oui, pour les articles qui font partie de notre stock de base. Pour les articles commandés ou fabriqués sur mesure, nous demandons parfois, après concertation, de payer une partie à l’avance. Au retrait, vous pouvez payer avec Bancontact, avec l’application Payconiq, par banque mobile ou en espèces.",
  },
  {
    q: "Fabriquez-vous aussi sur mesure\u00a0?",
    text: "Le sur mesure est possible pour un grand nombre d’articles de notre site web. Si ce n’est pas indiqué, demandez-nous des informations complémentaires et nous vous enverrons les données nécessaires.",
  },
  {
    q: "Pouvez-vous aussi monter ou poser les articles\u00a0?",
    text: "Nous pouvons fixer un rendez-vous pour passer chez vous et en discuter sur place. Si vous le souhaitez, nous vous établissons un devis sur demande. Pour toute autre question, vous pouvez toujours nous écrire ou nous appeler.",
  },
];

export default function FrenchFaq() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
      <SectionHeading as="h1" kicker="FAQ">Questions fréquentes</SectionHeading>
      <Faq items={FAQS} title="Produits, livraison et paiement" id="questions-frequentes" />
      <p className="mt-8 leading-7 text-ink/75">
        Une autre question&nbsp;? Écrivez-nous à <a href={EMAIL.href} className={link}>{EMAIL.label}</a>, appelez le{" "}
        <a href={PHONE.href} className={link}>{PHONE.label}</a> ou utilisez la <Link href="/fr/contact/" className={link}>page de contact</Link>.
      </p>
    </div>
  );
}
