import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE } from "@/lib/site";
import { notFound } from "next/navigation";
import LegacyContent from "@/components/LegacyContent";
import { withNewArtikels } from "@/lib/artikel-cards";
import LegacyProductPage from "@/components/LegacyProductPage";
import LegacyProjectPage from "@/components/LegacyProjectPage";
import RealisatiesFilter from "@/components/RealisatiesFilter";
import {
  getLegacyPage,
  isPermanentlyNoindexLegacyPath,
  legacyMetadataDescription,
  legacyMetadataTitle,
  legacyPages,
} from "@/lib/legacy";
import { legacyProduct } from "@/lib/legacy-product";
import { isLegacyProject, newRealisaties, REALISATIE_FILTERS, realisatieKinds, snapshotRealisaties } from "@/lib/realisaties";
import { siteIndexingEnabled } from "@/lib/site";

type Props = { params: Promise<{ slug: string[] }> };

export function generateStaticParams() {
  const explicit = new Set(["/", "/producten/", "/aanbiedingen-2/", "/contact/", "/offerte-aanvragen/", "/over-ons/", "/houten-tuinpoorten/", "/landelijke-afsluiting/",
    // Legal pages, rewritten Nov 2026 (src/components/LegalPage.tsx).
    "/algemene-voorwaarden-van-beho-comm-v/", "/gebruiksvoorwaarden/", "/privacyverklaring/", "/cookiebeleid-eu/", "/verzoek-toegang-tot-data/",
    // Blog rewritten by Natuurhout, Nov 2026 (src/app/kastanjes-bewaren/page.tsx).
    "/kastanjes-bewaren/"]);
  return legacyPages
    .filter((page) => !explicit.has(page.pathname))
    .map((page) => ({ slug: page.pathname.split("/").filter(Boolean) }));
}

function ogPhoto(page: NonNullable<ReturnType<typeof getLegacyPage>>): string | undefined {
  // Own photos only: absolute wp-content URLs count as WordPress hotlinks (migration:audit:built).
  const first = legacyProduct(page)?.photos[0]?.src;
  return first && /^\/fotos\/.+\.(jpe?g|png)$/i.test(first) ? first : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getLegacyPage(slug);
  if (!page) return {};
  const title = legacyMetadataTitle(page);
  const description = legacyMetadataDescription(page) || undefined;

  return {
    title,
    description,
    alternates: { canonical: page.canonical },
    robots: !siteIndexingEnabled || isPermanentlyNoindexLegacyPath(page.pathname)
      ? { index: false, follow: false }
      : undefined,
    openGraph: {
      title,
      description,
      url: page.canonical,
      locale: "nl_BE",
      type: page.kind === "page" ? "website" : "article",
      // The page's own first photo (Facebook only takes JPEG/PNG), else the site's default.
      images: [ogPhoto(page) ?? DEFAULT_OG_IMAGE],
    },
  };
}

export default async function LegacyRoute({ params }: Props) {
  const { slug } = await params;
  const page = getLegacyPage(slug);
  if (!page) notFound();
  // The "Producten & Prijzen" pages use the shop's product layout.
  const product = legacyProduct(page);
  if (product) return <LegacyProductPage page={page} info={product} />;
  // Customer projects use the shared project layout.
  if (isLegacyProject(page.pathname)) return <LegacyProjectPage page={page} />;
  // The realisations overview: every project as the same card, the ones
  // added since WordPress first (approved, handbuilt-routes.json).
  if (page.pathname === "/onze-realisaties/") {
    return (
      <div data-legacy-product={page.pathname} className="mx-auto w-full max-w-[1240px] px-4 py-9 sm:px-6 lg:px-10 lg:py-14">
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">{page.heading}</h1>
        <p className="mt-3 max-w-2xl text-ink/60">Projecten van Natuurhout bij onze klanten, met foto&apos;s van op de werf. De nieuwste staan eerst.</p>
        <RealisatiesFilter
          items={[...newRealisaties(), ...snapshotRealisaties(page)].map((item) => ({ ...item, kinds: realisatieKinds(item.href) }))}
          filters={REALISATIE_FILTERS}
        />
      </div>
    );
  }
  // Tips & Ideeën: the articles written since WordPress come first in the
  // snapshot's own blog grid (approved, handbuilt-routes.json).
  if (page.pathname === "/tipsenideeen/") return <LegacyContent page={{ ...page, html: withNewArtikels(page.html) }} />;
  return <LegacyContent page={page} />;
}
