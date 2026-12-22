import type { Metadata } from "next";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { preload } from "react-dom";
import { ArrowRight, Handshake, Leaf, Mail, Recycle, ShieldCheck, Store, Truck } from "lucide-react";
import CategoryCarousel from "@/components/CategoryCarousel";
import Faq, { type FaqItem } from "@/components/Faq";
import { HolidayHeroBox } from "@/components/Holiday";
import ProductSlider from "@/components/ProductSlider";
import { EMAIL } from "@/lib/contact";
import { CALCULATOR_HEKWERK_PHOTO, CALCULATOR_VLECHTSCHERM_PHOTO } from "@/lib/extra-photos";
import { carouselTiles, HERO_PHOTO, popularRoll, priceFrom, rails } from "@/lib/home";
import { localHref } from "@/lib/i18n";
import { FR_PRODUCTS } from "@/lib/i18n/products";
import { siteUrl } from "@/lib/site";

/*
 * French homepage: the products, order and prices of the Dutch one
 * (src/lib/home.ts), its texts in French. Not here: the customer projects and
 * the articles, which are not translated, and the Dutch deal box.
 */
const TITLE = "Ganivelles, clôtures et portillons en bois | Natuurhout";
const DESCRIPTION =
  "Ganivelles, clôtures et portillons en châtaignier, robinier et noisetier, directement chez le spécialiste à Zele. Aussi piquets et panneaux. Livraison en Belgique.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${siteUrl}/fr/` },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${siteUrl}/fr/`, locale: "fr_BE", type: "website", images: [{ url: CALCULATOR_HEKWERK_PHOTO }] },
};

const href = (dutch: string) => localHref("fr", dutch);

const mainProducts = [
  {
    title: "Ganivelles en châtaignier",
    href: href("/shop/kastanje-rasterwerk/"),
    src: CALCULATOR_HEKWERK_PHOTO,
    text: "La clôture champêtre classique, de 60 cm à 1,80 m de haut.",
    popular: popularRoll("kastanje-rasterwerk", "120cm / 4.5/5cm", "4,5/5 cm", "fr"),
  },
  {
    title: "Ganivelles en robinier",
    href: href("/shop/robinia-hekwerk/"),
    src: "/fotos/robinia-hekwerk-hoofdfoto.jpg",
    text: "Le bois européen le plus durable, de 1 m à 1,50 m de haut.",
    popular: popularRoll("robinia-hekwerk", "120cm / 4cm", "4 cm", "fr"),
  },
  {
    title: "Clôture en noisetier",
    href: href("/shop/hazelaar-hekwerk/"),
    src: "/fotos/web/hazelaar-afsluiting.jpg",
    text: "Légère et champêtre, de 60 cm à 1,50 m de haut.",
    popular: popularRoll("hazelaar-hekwerk", "120cm / 3/5cm", "3/5 cm", "fr"),
  },
  {
    title: "Portillons en bois",
    href: href("/houten-tuinpoorten/"),
    src: "/fotos/kastanje-premium-poort-hekwerk.jpg",
    text: "En châtaignier, robinier et noisetier, aussi sur mesure.",
    popular: { label: "Portillon premium en châtaignier", price: `à partir de ${priceFrom("kastanje-poorten") ?? ""}` },
  },
];

const secondaryProducts = [
  { title: "Piquets en châtaignier", href: href("/shop/palen/"), src: "/fotos/kastanje-palen.jpg", price: priceFrom("palen") },
  { title: "Piquets en robinier", href: href("/shop/robinia-palen/"), src: "/fotos/web/robinia-hekwerk-120cm-4cm.jpg", price: priceFrom("robinia-palen") },
  { title: "Panneaux tressés", href: href("/assortiment/vlechtschermen/"), src: CALCULATOR_VLECHTSCHERM_PHOTO, price: priceFrom("hazelaar-scherm-trepanel") },
  { title: "Bacs potagers", href: href("/shop/tuinbakken-hazelaar/"), src: "/fotos/web/moestuinbak-hazelaar.jpg", price: priceFrom("tuinbakken-hazelaar") },
];

// Two Dutch pages with one French page (made to measure) give one tile.
const tiles = carouselTiles.flatMap((tile, i) => {
  const target = href(tile.href);
  const label = Object.values(FR_PRODUCTS).find((product) => target === `/fr/produit/${product.slug}/`)?.title ?? tile.label;
  return carouselTiles.findIndex((other) => href(other.href) === target) === i ? [{ ...tile, href: target, label }] : [];
});

const usps = [
  { icon: ShieldCheck, title: "Entreprise familiale, 15 ans d’expérience", text: "Les conseils de gens qui connaissent le bois." },
  { icon: Store, title: "Grand stock", text: "Ce qui est en stock est livré dans la semaine, ou plus vite si nécessaire." },
  { icon: Truck, title: "Livraison par nos soins", text: "Nous livrons nous-mêmes dans toute la Belgique, ou vous venez chercher à Zele." },
  { icon: Handshake, title: "Aide au chargement", text: "Retrait à Zele\u00a0? Nous vous aidons à charger et vous conseillons." },
];

const principles = [
  {
    icon: Leaf,
    title: "Un bois qui n’a besoin d’aucun traitement",
    text: "Le châtaignier (Castanea sativa) est riche en tanin. Il résiste donc naturellement aux intempéries, sans traitement, peinture ni chimie. Il prend une belle teinte grisée et dure des années.",
  },
  {
    icon: Recycle,
    title: "Issu de taillis, pas de coupes à grande échelle",
    text: "Notre bois provient de la taille de châtaigneraies. Après dix à quinze ans, les rejets ont repoussé. Une alternative honnête aux bois durs tropicaux et aux résineux traités.",
  },
  {
    icon: ShieldCheck,
    title: "Des conseils de gens du métier",
    text: "Nous livrons aux particuliers, aux pouvoirs publics et aux entreprises. Vous recevez la clôture qui convient à votre terrain et à votre budget, même si c’est un modèle plus simple que prévu.",
  },
];

const roll = mainProducts[0].popular;
const FAQS: FaqItem[] = [
  {
    q: "Quelle clôture choisir\u00a0: châtaignier, robinier ou noisetier\u00a0?",
    text: "Le châtaignier est le grand classique\u00a0: durable sans traitement (environ 15 à 25 ans) et disponible dans le plus de hauteurs. Le robinier est le bois européen le plus durable (environ 25 à 40 ans) et très solide. Le noisetier est plus léger et convient bien autour de parterres et de potagers (environ 10 ans).",
  },
  {
    q: "Combien coûtent des ganivelles en châtaignier\u00a0?",
    text: `Les ganivelles en châtaignier se vendent par rouleau de 5 ou 10 mètres.${roll ? ` Le rouleau le plus choisi (${roll.label}) coûte ${roll.price}, TVA comprise.` : ""} Comptez en plus un piquet tous les 1,80 m environ.`,
  },
  {
    q: "Vendez-vous aussi des portillons assortis\u00a0?",
    text: "Oui. Pour les ganivelles en châtaignier, il y a les portillons premium, les portillons vissés et les portillons sur mesure\u00a0; nous avons aussi des portillons en robinier et en noisetier et des barrières Cleft & Field pour les prairies. La plupart des portillons sont livrés avec les poteaux, les ferrures et la fermeture.",
  },
  {
    q: "Livrez-vous dans toute la Belgique\u00a0?",
    text: "Oui. Depuis Zele (Flandre-Orientale), nous livrons nous-mêmes dans toute la Belgique. Ce qui est en stock est livré dans la semaine, ou plus vite si nécessaire. Sur demande, nous posons votre clôture. Le retrait est possible à Zele.",
  },
  {
    q: "Le châtaignier doit-il être traité\u00a0?",
    text: "Non. Le châtaignier est riche en tanin et résiste donc naturellement aux intempéries, sans peinture ni traitement chimique. Avec le temps, le bois prend une belle teinte grisée.",
  },
];

const kicker = "flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent";
const inline = "font-medium text-accent underline underline-offset-2";

function Kicker({ children }: { children: string }) {
  return (
    <p className={kicker}>
      <span aria-hidden className="h-px w-8 bg-accent" />
      {children}
    </p>
  );
}

export default function FrenchHome() {
  const hero = getImageProps({ src: HERO_PHOTO, alt: "", fill: true, sizes: "100vw" }).props;
  preload(hero.src, { as: "image", fetchPriority: "high", imageSrcSet: hero.srcSet, imageSizes: hero.sizes });
  return (
    <>
      <section className="relative isolate overflow-hidden bg-brand-dark">
        <Image src={HERO_PHOTO} alt="Ganivelles en châtaignier sur une pelouse, avec la camionnette de Natuurhout" fill sizes="100vw" loading="eager" fetchPriority="high" className="object-cover opacity-60" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-brand-dark/95 via-brand-dark/75 to-brand-dark/35" />
        <div className="relative mx-auto w-full max-w-[80rem] px-4 py-20 sm:px-6 lg:px-10 lg:py-24">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent-bright">Natuurhout – spécialiste du châtaignier, Zele</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Clôtures et portillons en châtaignier, robinier et noisetier
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">
            Des ganivelles non traitées en rouleau et des portillons de jardin assortis, directement de notre stock à Zele. Aussi piquets, panneaux tressés
            et bacs potagers. Livraison dans toute la Belgique.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/fr/boutique/" className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-accent-deep">
              Voir clôtures &amp; portillons <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href={href("/offerte-aanvragen/")} className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:border-white/70 hover:bg-white/10">
              Demander un devis
            </Link>
          </div>
          <HolidayHeroBox />
        </div>
      </section>

      <section className="border-b border-line bg-white">
        <div className="mx-auto grid w-full max-w-[80rem] gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-10">
          {usps.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-3">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div>
                <p className="text-sm font-semibold text-ink">{title}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-ink/65">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mx-auto w-full max-w-[80rem] overflow-x-clip px-4 sm:px-6 lg:px-10">
        <section className="pt-14" aria-labelledby="clotures-portillons">
          <Kicker>Notre spécialité</Kicker>
          <h2 id="clotures-portillons" className="mt-3 font-display text-3xl font-bold tracking-tight">Choisissez votre clôture et le portillon assorti</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-ink/70">
            Des clôtures en rouleau dans trois essences de bois, avec les portillons assortis. Toutes les hauteurs, tous les écartements et les prix (TVA
            comprise) se trouvent sur la page du produit.
          </p>
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
            {mainProducts.map((product) => (
              <li key={product.href}>
                <Link href={product.href} className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lg hover:shadow-ink/10">
                  <span className="relative block aspect-[4/3] overflow-hidden bg-brand-soft/50">
                    <Image src={product.src} alt={product.title} fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                  </span>
                  <span className="flex flex-1 flex-col p-4">
                    <span className="font-display text-lg font-semibold leading-tight text-ink group-hover:text-accent-deep">{product.title}</span>
                    <span className="mt-1 text-sm leading-snug text-ink/65">{product.text}</span>
                    {product.popular && (
                      <span className="mt-auto block border-t border-line pt-3 text-sm">
                        <span className="block text-[11px] font-semibold uppercase tracking-wide text-accent-deep">Le plus choisi</span>
                        <span className="block text-ink/65">{product.popular.label}</span>
                        <strong className="block text-ink">{product.popular.price}</strong>
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="pt-12" aria-labelledby="piquets-panneaux">
          <h2 id="piquets-panneaux" className="font-display text-2xl font-bold tracking-tight">Piquets, panneaux tressés et bacs potagers</h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {secondaryProducts.map((product) => (
              <li key={product.href}>
                <Link href={product.href} className="group flex items-center gap-3 rounded-xl border border-line bg-white p-2.5 transition-colors hover:border-accent">
                  <span className="relative h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-brand-soft/60">
                    <Image src={product.src} alt="" fill sizes="64px" className="object-cover" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold leading-snug text-ink group-hover:text-accent-deep">{product.title}</span>
                    {product.price && <span className="block text-xs text-ink/60">à partir de {product.price}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="pt-14">
          <Kicker>Gamme</Kicker>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">Tous les groupes de produits</h2>
          <div className="mt-6">
            <CategoryCarousel tiles={tiles} />
          </div>
        </section>

        <section className="pt-16">
          <Kicker>Boutique en ligne</Kicker>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">Livrable directement de notre stock</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-ink/70">
            Toute notre gamme. Les prix sont TVA comprise&nbsp;; vous commandez directement via la liste de prix sur chaque page de produit.
          </p>
          <div className="mt-10 space-y-14">
            {rails.map((section) => (
              <ProductSlider key={section.title} products={section.items} title={section.title} href={section.href} />
            ))}
          </div>
        </section>

        <section className="pt-20">
          <Kicker>À propos de Natuurhout</Kicker>
          <h2 className="mt-3 max-w-3xl font-display text-3xl font-bold tracking-tight">Ce que nous défendons</h2>
          <div className="mt-5 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="max-w-3xl space-y-4 leading-7 text-ink/80">
              <p>
                Natuurhout est le spécialiste du châtaignier non traité à Zele. Nous livrons des{" "}
                <Link href={href("/shop/kastanje-rasterwerk/")} className={inline}>ganivelles en châtaignier</Link>, des{" "}
                <Link href={href("/shop/robinia-hekwerk/")} className={inline}>ganivelles en robinier</Link> et des{" "}
                <Link href={href("/shop/hazelaar-hekwerk/")} className={inline}>clôtures en noisetier</Link>, avec les{" "}
                <Link href={href("/houten-tuinpoorten/")} className={inline}>portillons</Link> assortis, aux particuliers, aux pouvoirs publics et aux
                entreprises dans toute la Belgique&nbsp;: d’un seul rouleau pour un jardin avant à la clôture complète d’une prairie pour chevaux.
              </p>
              <div className="space-y-5 pt-2">
                {principles.map(({ icon: Icon, title, text }) => (
                  <div key={title} className="flex gap-3.5">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <h3 className="font-semibold text-ink">{title}</h3>
                      <p className="mt-1 leading-7 text-ink/75">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <h3 className="pt-4 font-display text-xl font-semibold text-ink">Piquets, panneaux, Post &amp; Rail et grillage à moutons</h3>
              <p>
                Une bonne clôture repose sur de bons piquets&nbsp;: en <Link href={href("/shop/palen/")} className={inline}>châtaignier</Link> ou en{" "}
                <Link href={href("/shop/robinia-palen/")} className={inline}>robinier</Link>, écorcés et appointés, éventuellement avec un Postsaver pour une
                durée de vie plus longue. Pour plus d’intimité, il y a les{" "}
                <Link href={href("/assortiment/vlechtschermen/")} className={inline}>panneaux tressés en noisetier</Link>. Pour les chevaux et le bétail, il y a
                la clôture <Link href={href("/shop/post-rail-omheining/")} className={inline}>Post &amp; Rail</Link> en châtaignier, et le{" "}
                <Link href="/fr/boutique/#gaas" className={inline}>grillage à moutons</Link> pour les petits animaux.
              </p>
            </div>

            <aside className="lg:pt-2">
              <div className="rounded-card border border-line bg-white p-6">
                <div className="flex items-center gap-4">
                  <Image src="/mascotte-welkom.webp" alt="L’écureuil de Natuurhout vous souhaite la bienvenue" width={551} height={640} className="h-24 w-auto shrink-0" />
                  <div>
                    <p className="font-display text-lg font-semibold leading-tight">Besoin d’aide&nbsp;?</p>
                    <p className="mt-1 text-sm text-ink/65">Nous calculons volontiers votre clôture avec vous.</p>
                  </div>
                </div>
                <div className="mt-5 space-y-1.5 border-t border-line pt-4 text-sm">
                  <a href={EMAIL.href} className="flex items-center gap-2 font-semibold text-accent hover:text-accent-deep">
                    <Mail aria-hidden className="h-4 w-4" /> {EMAIL.label}
                  </a>
                  <p className="pt-2 text-ink/60">Adolf Van Der Moerenstraat 39, 9240 Zele</p>
                  <p className="text-ink/60">Lu–ve 9h00–18h00 · sa 9h00–12h00</p>
                </div>
                <Link href="/fr/contact/" className="mt-5 inline-flex text-sm font-medium text-accent hover:text-accent-deep">Contactez-nous →</Link>
              </div>
            </aside>
          </div>
        </section>

        <Faq items={FAQS} title="Questions fréquentes sur les clôtures et portillons" id="questions-frequentes" />
      </div>

      <section className="mt-20 border-b border-white/10 bg-brand-dark">
        <div className="mx-auto flex w-full max-w-[80rem] flex-col gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">Prêt à composer votre clôture&nbsp;?</h2>
            <p className="mt-2 max-w-xl text-white/70">Composez clôture, piquets et portillon et voyez aussitôt un prix indicatif, ou demandez un devis sur mesure.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={href("/calculator/")} className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-accent-deep">
              Vers le calculateur <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/fr/boutique/" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:border-white/70 hover:bg-white/10">
              Vers la boutique <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
