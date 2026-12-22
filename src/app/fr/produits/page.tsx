import type { Metadata } from "next";
import Link from "next/link";
import Faq, { type FaqItem } from "@/components/Faq";
import SectionHeading from "@/components/SectionHeading";
import ShopCatalogue from "@/components/ShopCatalogue";
import { ADDRESS, EMAIL } from "@/lib/contact";
import { siteUrl } from "@/lib/site";

const TITLE = "Nos produits\u00a0: clôtures, portillons et piquets en bois | Natuurhout";
const DESCRIPTION = "Toute la gamme Natuurhout avec les prix\u00a0: ganivelles, portillons, piquets, panneaux tressés et matériel de pose, livrés dans toute la Belgique.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${siteUrl}/fr/produits/` },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${siteUrl}/fr/produits/`, locale: "fr_BE", type: "website" },
};

const link = "font-semibold text-accent-deep underline underline-offset-2 hover:text-ink";

// The questions of /producten/ (ProductenFaq), in French.
const FAQS: FaqItem[] = [
  {
    q: "Livrez-vous les marchandises\u00a0?",
    text: "Oui, nous livrons nous-mêmes dans toute la Belgique. Ce qui est en stock est livré dans la semaine, ou plus vite si nécessaire. Le prix de la livraison dépend du lieu et de la taille de votre commande.",
  },
  {
    q: "Puis-je retirer les articles moi-même\u00a0?",
    text: `Oui, tous les matériaux peuvent être retirés à Zele (${ADDRESS.street}, ${ADDRESS.city}). Écrivez-nous de préférence un e-mail à l’avance (${EMAIL.label}), nous vérifions alors si tout est en stock. Nous vous aidons à charger.`,
  },
  {
    q: "Puis-je payer lors du retrait\u00a0?",
    text: "Oui. Au retrait, vous pouvez payer en espèces, avec Payconiq ou avec Bancontact. Pour des articles commandés ou fabriqués sur mesure, un acompte peut être demandé.",
  },
  {
    q: "Pouvez-vous aussi poser ma clôture\u00a0?",
    text: `Oui, sur demande nous vous faisons un devis pour la pose et nous pouvons passer sur place. Envoyez de préférence des photos de la situation par e-mail à ${EMAIL.label}.`,
  },
  {
    q: "Quelle est la différence entre le noisetier, le châtaignier et le robinier\u00a0?",
    text: "Le châtaignier est le grand classique non traité, protégé par son tanin naturel, avec une durée de vie allant jusqu’à 25 ans environ. Le robinier est le bois européen le plus dur et le plus durable (classe de durabilité 1)\u00a0: il dure de 25 à 40 ans, sans entretien. Le noisetier est léger, élégant et abordable, mais un peu moins durable que le châtaignier\u00a0; il dure plus longtemps si vous le posez juste au-dessus du sol.",
  },
  {
    q: "Fabriquez-vous aussi sur mesure\u00a0?",
    text: `Oui, pour beaucoup d’articles, comme nos portillons en châtaignier. Envoyez-nous vos dimensions à ${EMAIL.label}.`,
  },
];

export default function FrenchShop() {
  return (
    <div className="w-full px-4 py-12 sm:px-6 lg:px-10">
      <SectionHeading as="h1" kicker="Gamme">Nos produits</SectionHeading>
      <p className="mt-4 max-w-2xl leading-relaxed text-ink/70">
        Tous nos produits et prix (TVA comprise) en un aperçu. Choisissez une catégorie pour aller aux produits. Une question ou besoin d’un conseil&nbsp;?
        Écrivez-nous à <a href={EMAIL.href} className={link}>{EMAIL.label}</a> ou via la <Link href="/fr/contact/" className={link}>page de contact</Link>.
      </p>
      <ShopCatalogue lang="fr" />
      <div className="max-w-4xl scroll-mt-24" id="faq">
        <Faq items={FAQS} title="Questions fréquentes" id="questions-frequentes" />
      </div>
    </div>
  );
}
