"use client";

import { usePathname } from "next/navigation";
import { dutchHref, localHref } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/use-lang";

/** NL / FR in the header: the same page in the other language, or that homepage when it has none. */
export default function LanguageSwitch() {
  const pathname = usePathname();
  const lang = useLang();
  const french = localHref("fr", pathname);
  const href = lang === "fr" ? dutchHref(pathname) : french.startsWith("/fr/") ? french : "/fr/";
  const current = (label: string) => <span aria-current="true" className="px-1 text-white">{label}</span>;
  const other = (code: "nl" | "fr", name: string) => (
    // A plain link: each language has its own root layout. The query stays (an order's thank-you page).
    <a
      href={href}
      hrefLang={code}
      lang={code}
      aria-label={name}
      onClick={(event) => {
        event.currentTarget.search = window.location.search;
      }}
      className="px-1 text-white/70 underline underline-offset-4 transition-colors hover:text-accent-bright"
    >
      {code.toUpperCase()}
    </a>
  );
  return (
    <div className="flex h-full shrink-0 items-center text-[13px] font-bold desk:text-sm">
      {lang === "nl" ? current("NL") : other("nl", "Nederlands")}
      <span aria-hidden className="text-white/40">|</span>
      {lang === "fr" ? current("FR") : other("fr", "Français")}
    </div>
  );
}
