import { mainPage, SHOP_CANONICAL } from "@/lib/canonical-pages";
import { FR } from "./fr";
import { FR_PRODUCTS } from "./products";
import { FR_ROUTES } from "./routes";

/*
 * Dutch and French. The Dutch text in the code is the key: t("Openingsuren")
 * gives the same text on the Dutch site and its translation from fr.ts on
 * /fr/. TypeScript refuses a t() without a French entry.
 *
 * Only translate what is shown. Prices, stock, volume pricing and deals read
 * the Dutch product titles and labels, so those stay Dutch in the data.
 *
 * Server components get `lang` as a prop, client components call useLang().
 */
export type Lang = "nl" | "fr";

export const translator = (lang: Lang) => (text: keyof typeof FR) => (lang === "fr" ? FR[text] : text);

/** For texts from data (menu, products): Dutch while there is no translation yet. */
export const translate = (lang: Lang, text: string): string => (lang === "fr" && (FR as Record<string, string>)[text]) || text;

const productPath = (handle: string) => `/fr/produit/${FR_PRODUCTS[handle]?.slug ?? handle}/`;

// A /project/ page two products share (SHOP_CANONICAL) opens the first of the two.
const PROJECT_PAGES = Object.fromEntries(Object.entries(SHOP_CANONICAL).reverse().map(([handle, path]) => [path, productPath(handle)]));

/** The French address of a Dutch page (query and hash kept); the Dutch page while there is no French one. */
export function localHref(lang: Lang, href: string): string {
  if (lang === "nl") return href;
  const [, path, rest] = /^([^?#]*)(.*)$/.exec(href)!;
  const handle = /^\/shop\/([\w-]+)\/$/.exec(path)?.[1];
  const target = FR_ROUTES[path] ?? (handle ? productPath(handle) : (PROJECT_PAGES[path] ?? path));
  return target.includes("#") ? target : target + rest;
}

/** The Dutch address of a French page; the Dutch homepage for an unknown one. */
export function dutchHref(path: string): string {
  const slug = /^\/fr\/produit\/([\w-]+)\/$/.exec(path)?.[1];
  if (slug) return mainPage(Object.keys(FR_PRODUCTS).find((handle) => FR_PRODUCTS[handle].slug === slug) ?? slug);
  return Object.keys(FR_ROUTES).find((dutch) => FR_ROUTES[dutch] === path) ?? "/";
}

/** A product's page: in Dutch its main page, in French always its own page. */
export const productHref = (lang: Lang, handle: string) => (lang === "fr" ? productPath(handle) : mainPage(handle));

/** A product's name; a promo card has a title of its own (in fr.ts). */
export const productTitle = (lang: Lang, product: { handle: string; title: string }): string =>
  lang === "fr" ? ((FR as Record<string, string>)[product.title] ?? FR_PRODUCTS[product.handle]?.title ?? product.title) : product.title;

/** The links in the French texts carry the Dutch address. */
export const withFrenchLinks = (html = "") => html.replace(/href="(\/[^"]*)"/g, (_, href: string) => `href="${localHref("fr", href)}"`);
