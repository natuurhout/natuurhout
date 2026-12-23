import type { MetadataRoute } from "next";
import { isPermanentlyNoindexLegacyPath, legacyPages } from "@/lib/legacy";
import { products } from "@/lib/catalog";
import { SHOP_CANONICAL } from "@/lib/canonical-pages";
import { groupHref, productMenu } from "@/lib/navigation";
import { NEW_PROJECTS, newProjectHref } from "@/lib/realisaties";
import { ARTIKELS, artikelHref } from "@/lib/artikels";
import { siteUrl } from "@/lib/site";
import { dutchHref, localHref, productHref } from "@/lib/i18n";
import { FR_LIVE, FR_ROUTES } from "@/lib/i18n/routes";

// Static export (Cloudflare Workers static assets).
export const dynamic = "force-static";

// French pages that are noindex (their own metadata).
const FR_NOINDEX = new Set(["/fr/panier/", "/fr/paiement/", "/fr/paiement/merci/", "/fr/mes-donnees/"]);
const frenchPaths = [
  ...new Set([...Object.values(FR_ROUTES).filter((path) => !path.includes("#")), ...products.map((product) => productHref("fr", product.handle))]),
].filter((path) => !FR_NOINDEX.has(path));

/** hreflang: the Dutch and the French page of a pair both name both. */
function languagePair(path: string) {
  const dutch = path.startsWith("/fr/") ? dutchHref(path) : path;
  const french = localHref("fr", dutch);
  if (!frenchPaths.includes(french) || dutchHref(french) !== dutch || (path !== dutch && path !== french)) return undefined;
  return { languages: { nl: siteUrl + dutch, fr: siteUrl + french, "x-default": siteUrl + dutch } };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const core: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/shop/`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/shop/kastanje/`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/calculator/`, changeFrequency: "monthly", priority: 0.8 },
    ...productMenu.map((group) => ({ url: `${siteUrl}${groupHref(group)}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...NEW_PROJECTS.map((project) => ({ url: `${siteUrl}${newProjectHref(project)}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...ARTIKELS.map((artikel) => ({ url: `${siteUrl}${artikelHref(artikel)}`, lastModified: new Date(artikel.date), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
  const legacy: MetadataRoute.Sitemap = legacyPages
    .filter((page) => !isPermanentlyNoindexLegacyPath(page.pathname))
    .map((page) => ({
      url: `${siteUrl}${page.pathname}`,
      lastModified: page.lastModified ? new Date(page.lastModified) : undefined,
      changeFrequency: page.kind === "archive" ? "weekly" : "monthly",
      priority: page.kind === "project" ? 0.7 : 0.6,
    }));
  // Products whose main page is a /project/ page are not listed twice (src/lib/canonical-pages.ts).
  const catalogue: MetadataRoute.Sitemap = products.filter((product) => !SHOP_CANONICAL[product.handle]).map((product) => ({
    url: `${siteUrl}/shop/${product.handle}/`,
    lastModified: product.publishedAt ? new Date(product.publishedAt) : undefined,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const dutch = [...core, ...legacy, ...catalogue];
  if (!FR_LIVE) return dutch;
  const french: MetadataRoute.Sitemap = frenchPaths.map((path) => ({ url: siteUrl + path, changeFrequency: "weekly", priority: 0.7 }));
  return [...dutch, ...french].map((entry) => ({ ...entry, alternates: languagePair(entry.url.slice(siteUrl.length)) }));
}
