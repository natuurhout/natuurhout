import { FR } from "./fr";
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

/** The French address of a Dutch page (query and hash kept); the Dutch page while there is no French one. */
export function localHref(lang: Lang, href: string): string {
  if (lang === "nl") return href;
  const [, path, rest] = /^([^?#]*)(.*)$/.exec(href)!;
  return (FR_ROUTES[path] ?? path) + rest;
}
