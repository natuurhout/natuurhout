import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import { prose } from "@/components/LegalPage";
import PhotoLightbox from "@/components/PhotoLightbox";
import { TIPS_FR, tipHref, withSketches } from "@/lib/artikels/fr";
import { HEKWERK_PLAATSEN } from "@/lib/artikels/kastanje-hekwerk-plaatsen";
import { withFrenchLinks } from "@/lib/i18n";
import { breadcrumbStructuredData } from "@/lib/seo";
import { DEFAULT_OG_IMAGE, siteUrl } from "@/lib/site";

/* A tip in French (src/lib/artikels/fr.ts). */

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return TIPS_FR.map((tip) => ({ slug: tip.slug }));
}

/** Own photos only: an absolute wp-content URL counts as a WordPress hotlink (migration:audit:built). */
const shareImage = (src: string) => (src.startsWith("/fotos/") ? src : DEFAULT_OG_IMAGE.url);

const find = async ({ params }: Props) => {
  const { slug } = await params;
  return TIPS_FR.find((tip) => tip.slug === slug);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const tip = await find(props);
  if (!tip) return {};
  const url = siteUrl + tipHref(tip);
  return {
    title: `${tip.title} | Natuurhout`,
    description: tip.summary,
    alternates: { canonical: url },
    openGraph: { title: tip.title, description: tip.summary, url, locale: "fr_BE", type: "article", publishedTime: tip.date, images: [{ url: shareImage(tip.image.src) }] },
  };
}

export default async function FrenchTipPage(props: Props) {
  const tip = await find(props);
  if (!tip) notFound();
  const html = withFrenchLinks(withSketches(tip.html, HEKWERK_PLAATSEN));
  // The how-to has its own step cards (.artikel); the others are running text.
  const cards = html.includes('class="nh-card"');

  return (
    <article className="mx-auto w-full max-w-[60rem] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: tip.title,
          description: tip.summary,
          datePublished: tip.date,
          inLanguage: "fr-BE",
          image: siteUrl + shareImage(tip.image.src),
          author: { "@type": "Organization", name: "Natuurhout" },
          publisher: { "@type": "Organization", name: "Natuurhout" },
          mainEntityOfPage: siteUrl + tipHref(tip),
        }}
      />
      <JsonLd data={breadcrumbStructuredData([{ name: "Accueil", path: "/fr/" }, { name: "Conseils & idées", path: "/fr/conseils/" }, { name: tip.title, path: tipHref(tip) }])} />
      <nav aria-label="Fil d’Ariane" className="text-sm text-ink/60">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/fr/" className="hover:text-accent-deep">Accueil</Link></li>
          <li aria-hidden>/</li>
          <li><Link href="/fr/conseils/" className="hover:text-accent-deep">Conseils &amp; idées</Link></li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="font-medium text-ink">{tip.title}</li>
        </ol>
      </nav>

      <header className="mt-8">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">{tip.title}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink/70">{tip.summary}</p>
        <p className="mt-4 flex items-center gap-1.5 text-sm text-ink/55">
          <Clock aria-hidden className="h-4 w-4" /> {tip.minutes} min de lecture
        </p>
      </header>

      <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-card bg-brand-soft/50">
        <Image src={tip.image.src} alt={tip.image.alt} fill preload sizes="(max-width: 960px) 100vw, 900px" className="object-cover" />
      </div>

      <div className={cards ? "artikel mt-10" : `mt-8 max-w-[48rem] ${prose}`} dangerouslySetInnerHTML={{ __html: html }} />

      {tip.photos && (
        <>
          <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {tip.photos.map((photo, i) => (
              <li key={photo.src}>
                <a href={photo.src} data-lightbox-index={i} className="relative block aspect-square cursor-zoom-in overflow-hidden rounded-card bg-brand-soft">
                  <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 50vw, 300px" className="object-cover" />
                </a>
                <p className="mt-1.5 text-sm text-ink/65">{photo.alt}</p>
              </li>
            ))}
          </ul>
          <PhotoLightbox photos={tip.photos} />
        </>
      )}

      <nav aria-label="Autres conseils" className="mt-12 border-t border-line pt-6">
        <Link href="/fr/conseils/" className="inline-flex items-center gap-2 font-semibold text-accent-deep hover:text-ink">
          <ArrowLeft aria-hidden className="h-4 w-4" /> Tous les conseils &amp; idées
        </Link>
      </nav>
    </article>
  );
}
