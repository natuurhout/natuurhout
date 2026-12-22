import { products } from "@/lib/catalog";
import { FR } from "./fr";
import { FR_ORDER, FR_PHRASES } from "./fr-order";
import { FR_PRODUCTS } from "./products";

/*
 * French for the texts that are put together in Dutch: order lines, the
 * calculator's material list, delivery answers. The data itself stays Dutch.
 */

/** Fills {0}, {1} … */
export const fill = (text: string, args: (string | number | false | null | undefined)[]) =>
  text.replace(/\{(\d)\}/g, (_, i: string) => String(args[Number(i)] || (args[Number(i)] === 0 ? 0 : "")));

let texts: Map<string, string> | null = null;
let pattern = /$^/;

function load(): Map<string, string> {
  if (texts) return texts;
  const own = Object.entries({ ...FR, ...FR_ORDER }).filter(([nl]) => !/[{<]/.test(nl));
  const titles = products.flatMap(({ handle, title }): [string, string][] => {
    const fr = FR_PRODUCTS[handle]?.title;
    return fr ? [[title, fr], [title.toLowerCase(), fr.toLowerCase()]] : [];
  });
  texts = new Map([...titles, ...own, ...Object.entries(FR_PHRASES)]);
  const keys = [...texts.keys()].sort((a, b) => b.length - a.length).map((nl) => nl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  // Whole words only, and not a place name (Heist-op-den-Berg, 2321 Meer).
  pattern = new RegExp(`(?<![\\p{L}-]|\\b\\d{4} )(?:${keys.join("|")})(?![\\p{L}-])`, "gu");
  return texts;
}

/** The Dutch words frenchText() does not know. */
export function untranslated(text: string): string {
  return load().has(text) ? "" : text.replace(pattern, " ");
}

export function frenchText(text: string): string {
  return load().get(text) ?? text.replace(pattern, (nl) => texts!.get(nl)!);
}

/** An order line: French, or as it was typed when it holds words of our own (a line added in the backend). */
export const frenchLine = (text: string): string => (/\p{Ll}{4,}/u.test(untranslated(text)) ? text : frenchText(text));
