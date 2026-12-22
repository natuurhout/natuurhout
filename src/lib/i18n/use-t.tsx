import { Fragment, type ReactNode } from "react";
import { localHref } from "@/lib/i18n";
import { FR } from "./fr";
import { FR_ORDER } from "./fr-order";
import { fill, frenchText } from "./order-texts";
import { useLang } from "./use-lang";

const TEXTS = { ...FR, ...FR_ORDER };

/*
 * The ordering screens in the language of the page:
 * t("nog {0}", price)  a text of our own, with its values;
 * tr(line.label)       a text from the data or put together in Dutch;
 * rich(t("… <0>…</0>"), (c) => <strong>{c}</strong>)  with links or bold parts;
 * to("/winkelmandje/") a link to the page in this language.
 */
export function useT() {
  const lang = useLang();
  const fr = lang === "fr";
  return {
    lang,
    t: (text: keyof typeof TEXTS, ...args: (string | number | false | null | undefined)[]) => fill(fr ? TEXTS[text] : text, args),
    tr: (text: string) => (fr ? frenchText(text) : text),
    rich: (text: string, ...parts: ((content: string) => ReactNode)[]) =>
      text.split(/(<\d>.*?<\/\d>)/).map((piece, i) => {
        const part = /^<(\d)>(.*)<\/\d>$/.exec(piece);
        return part ? <Fragment key={i}>{parts[Number(part[1])](part[2])}</Fragment> : piece;
      }),
    to: (href: string) => localHref(lang, href),
  };
}
