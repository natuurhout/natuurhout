import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import PhotoLightbox from "@/components/PhotoLightbox";
import { pricePerMeterFrom } from "@/lib/catalog";
import { categories } from "@/lib/categories";
import { EMAIL } from "@/lib/contact";
import { localHref } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";

/* "Over ons" in French: the same story, woods, team and workshop photos as src/app/(nl)/over-ons/page.tsx. */

const TITLE = "Clôtures de jardin en bois naturel | À propos de Natuurhout";
const DESCRIPTION =
  "Natuurhout à Zele\u00a0: spécialisé dans le châtaignier, et aussi robinier et noisetier. Clôtures, portillons et piquets, livrés dans toute la Belgique.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${siteUrl}/fr/a-propos/` },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${siteUrl}/fr/a-propos/`, locale: "fr_BE", type: "website" },
};

const href = (dutch: string) => localHref("fr", dutch);
const tilePhoto = (dutch: string) => categories.find((tile) => tile.href === dutch)?.src;

const WOODS = [
  {
    name: "Noisetier",
    fence: "Clôture en noisetier",
    badge: "Petit budget",
    life: "Une dizaine d’années",
    page: "/project/hazelaarrasterwerk/",
    perMeter: pricePerMeterFrom("hazelaar-hekwerk"),
    text: "La clôture naturelle la plus avantageuse. Elle dure une dizaine d’années sans traitement et donne tout de suite à votre jardin un aspect chaleureux et champêtre.",
  },
  {
    name: "Châtaignier",
    fence: "Ganivelles en châtaignier",
    badge: "Le grand classique",
    life: "15 à 25 ans",
    page: "/project/rasterwerk-kastanjehout/",
    perMeter: pricePerMeterFrom("kastanje-rasterwerk"),
    text: "Le châtaignier non traité est naturellement protégé par son tanin. C’est aussi la gamme la plus large\u00a0: clôtures en de nombreuses hauteurs, portillons (aussi sur mesure) et piquets.",
  },
  {
    name: "Robinier",
    fence: "Ganivelles en robinier",
    badge: "La plus longue durée de vie",
    life: "25 à 40 ans",
    page: "/project/robinia-rasterwerk/",
    perMeter: pricePerMeterFrom("robinia-hekwerk"),
    text: "Encore plus durable que le châtaignier\u00a0: le robinier est le bois européen le plus dur et le plus durable (classe de durabilité 1). Pour ceux qui veulent clôturer une fois et pour longtemps.",
  },
];

const UP = "/wp-content/uploads";
type Photo = { src: string; alt: string };
const photo = (path: string, alt: string): Photo => ({ src: `${UP}/${path}`, alt });
const STOCK = [
  photo("2019/09/Foto-Opslag.jpg", "Ganivelles en châtaignier en stock à Zele"),
  photo("2019/09/IMG_9193.jpg", "Notre dépôt de bois de châtaignier"),
  photo("2016/01/bg-palen.jpg", "Stock de piquets en châtaignier"),
];
const MAKER = photo("2015/02/8610836261_d57a55318e.jpg", "Un portillon en châtaignier en cours de fabrication dans notre atelier");
const WORKSHOP = [
  photo("2015/02/8614671122_e7b08ba0af.jpg", "Au travail dans l’atelier"),
  photo("2015/02/8610835143_3c1485100a.jpg", "Assemblage d’un portillon"),
  photo("2015/02/8610834781_45e7cf42b5.jpg", "Fixation des lattes d’un portillon"),
  photo("2015/02/8611943010_a8958f85bb.jpg", "Finition d’un portillon en châtaignier"),
  photo("2015/02/8611944184_97515e6bf2.jpg", "Une latte est rabotée sur mesure"),
  photo("2015/02/8610835869_272fac33d9.jpg", "Assemblage à tenon et mortaise en châtaignier"),
  photo("2015/02/8610840139_d84997f6f1.jpg", "Perçage d’un poteau"),
  photo("2015/02/8610840535_4b2264b992.jpg", "Perçage d’un poteau de portillon"),
  photo("2015/02/8610839575_9d0b7bd10a.jpg", "Piquets en châtaignier prêts pour un portillon"),
  photo("2015/02/8613561581_dea58309f2.jpg", "Déchargement d’une cargaison de châtaignier"),
];
const ALL = [...STOCK, MAKER, ...WORKSHOP];
const TEAM = [1, 2, 3, 4].map((n) => `/fotos/team/team-${n}-zw.jpg`);

const h2 = "font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl";
const prose = "space-y-4 text-[17px] leading-8 text-ink/80";
const inline = "font-semibold text-accent-deep underline decoration-accent/40 underline-offset-2 hover:text-ink hover:decoration-ink";

function Figure({ photo: p, sizes, className = "" }: { photo: Photo; sizes: string; className?: string }) {
  return (
    <a href={p.src} data-lightbox-index={ALL.indexOf(p)} className={`group relative block aspect-[4/3] cursor-zoom-in overflow-hidden rounded-card bg-brand-soft ${className}`}>
      <Image src={p.src} alt={p.alt} fill sizes={sizes} className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
    </a>
  );
}

export default function FrenchAbout() {
  return (
    <div className="mx-auto w-full max-w-[72rem] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <header className="max-w-3xl">
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-deep">
          <span aria-hidden className="h-px w-8 bg-accent" />
          Entreprise familiale à Zele · 15 ans d’expérience
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">À propos de Natuurhout&nbsp;: clôtures de jardin à Zele</h1>
        <div className={`mt-6 ${prose}`}>
          <p>
            Natuurhout est une entreprise familiale de Zele, spécialisée dans les clôtures naturelles pour jardins et prairies. Nous avons commencé avec le
            châtaignier et en avons fait notre spécialité. Aujourd’hui, nous livrons aussi du{" "}
            <Link href={href("/project/robinia-rasterwerk/")} className={inline}>robinier</Link> et du{" "}
            <Link href={href("/project/hazelaarrasterwerk/")} className={inline}>noisetier</Link>&nbsp;: toujours du bois non traité, pour les particuliers, les
            pouvoirs publics et les entreprises.
          </p>
          <p>
            Notre gamme comprend des clôtures, des <Link href={href("/houten-tuinpoorten/")} className={inline}>portillons</Link>, des piquets et des panneaux
            tressés. Une clôture en bois naturel délimite un jardin ou un terrain, mais aussi une prairie pour moutons, chevaux, vaches ou cerfs. Elle protège
            du vent, sécurise une piscine ou un étang et cache les endroits moins jolis, comme le compost.
          </p>
        </div>
      </header>

      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
        {STOCK.map((p, i) => (
          <Figure key={p.src} photo={p} className={i === 0 ? "col-span-2 md:col-span-1" : ""} sizes="(max-width: 768px) 50vw, 33vw" />
        ))}
      </div>

      <section aria-labelledby="essences" className="mt-16 lg:mt-20">
        <h2 id="essences" className={h2}>Trois essences de bois, pour chaque budget</h2>
        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {WOODS.map((wood) => {
            const src = tilePhoto(wood.page);
            return (
              <li key={wood.name} className="flex flex-col overflow-hidden rounded-card border border-line bg-white">
                <Link href={href(wood.page)} className="group relative block aspect-[4/3] overflow-hidden bg-brand-soft">
                  {src && <Image src={src} alt={wood.fence} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />}
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-accent-deep shadow-sm">{wood.badge}</span>
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-xl font-bold text-ink">
                    <Link href={href(wood.page)} className="hover:text-accent-deep">{wood.fence}</Link>
                  </h3>
                  <dl className="mt-3 grid grid-cols-2 gap-3 rounded-xl bg-brand-soft/60 px-3.5 py-2.5 text-sm">
                    <div>
                      <dt className="text-xs text-ink/55">Durée de vie</dt>
                      <dd className="font-semibold text-ink">{wood.life}</dd>
                    </div>
                    {wood.perMeter && (
                      <div>
                        <dt className="text-xs text-ink/55">Prix</dt>
                        <dd className="font-semibold text-ink">dès {wood.perMeter}/m</dd>
                      </div>
                    )}
                  </dl>
                  <p className="mt-3 text-[15px] leading-7 text-ink/75">{wood.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink/70">
          Vous hésitez entre les essences&nbsp;?
          <a href={EMAIL.href} className="inline-flex items-center gap-1.5 font-semibold text-accent-deep hover:text-ink">
            <Mail aria-hidden className="h-4 w-4" /> Écrivez-nous
          </a>
        </p>
      </section>

      <section aria-labelledby="equipe" className="mt-16 lg:mt-20">
        <h2 id="equipe" className={h2}>L’équipe de Natuurhout</h2>
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
          {TEAM.map((src, i) => (
            <li key={src} className="relative aspect-square overflow-hidden rounded-card bg-brand-soft">
              <Image src={src} alt={`Membre ${i + 1} de l’équipe de Natuurhout`} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover" />
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16 grid items-center gap-8 lg:mt-20 lg:grid-cols-2 lg:gap-14">
        <div>
          <h2 className={h2}>Le châtaignier est solide, polyvalent et beau</h2>
          <div className={`mt-4 ${prose}`}>
            <p>
              Grâce à sa dureté et à son tanin, le châtaignier (Castanea sativa) résiste bien à notre climat belge, sans traitement. C’est un produit naturel
              et écologique, issu de la taille des châtaigniers&nbsp;: après 10 à 15 ans, les rejets sont redevenus des arbres utilisables. Une belle
              alternative aux bois durs tropicaux et au bois traité chimiquement.
            </p>
            <p>
              Dans notre propre atelier, nous fabriquons des <Link href={href("/shop/kastanje-poort-geschroefd/")} className={inline}>portillons vissés</Link> et
              des <Link href={href("/shop/kastanje-poorten/")} className={inline}>portillons premium</Link> en châtaignier, aussi sur mesure.
            </p>
          </div>
        </div>
        <Figure photo={MAKER} sizes="(max-width: 1024px) 100vw, 50vw" />
      </section>

      <section className="mt-16 lg:mt-20">
        <h2 className={h2}>Dans notre atelier</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {WORKSHOP.map((p) => (
            <Figure key={p.src} photo={p} sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw" />
          ))}
        </div>
      </section>

      <div className="mt-16 flex flex-col items-start gap-5 rounded-card bg-brand-dark p-8 text-white sm:flex-row sm:items-center sm:justify-between lg:mt-20">
        <p className="font-display text-xl font-semibold sm:text-2xl">Curieux de savoir ce que nous pouvons faire pour vous&nbsp;?</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/fr/produits/" className="inline-flex items-center gap-2 rounded-sm border border-white/45 px-5 py-3 text-sm font-bold hover:bg-white hover:text-brand-dark">
            Voir nos produits
          </Link>
          <Link href="/fr/contact/" className="inline-flex items-center gap-2 rounded-sm bg-accent-deep px-5 py-3 text-sm font-bold hover:bg-[#9a520d]">
            Contactez-nous <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
        </div>
      </div>
      <PhotoLightbox photos={ALL} />
    </div>
  );
}
