"use client";

import { usePathname } from "next/navigation";
import { dutchHref, localHref } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/use-lang";

/** Drawn, not an emoji: Windows shows no flag emoji. */
const FrenchFlag = () => (
  <svg aria-hidden viewBox="0 0 3 2" className="mr-1 inline-block h-3 w-[18px] rounded-[2px] align-[-1px]">
    <path fill="#fff" d="M0 0h3v2H0z" />
    <path fill="#0055a4" d="M0 0h1v2H0z" />
    <path fill="#ef4135" d="M2 0h1v2H2z" />
  </svg>
);

/** NL / FR in the header: the same page in the other language, or that homepage when it has none. */
export default function LanguageSwitch() {
  const pathname = usePathname();
  const lang = useLang();
  const french = localHref("fr", pathname);
  const href = lang === "fr" ? dutchHref(pathname) : french.startsWith("/fr/") ? french : "/fr/";
  // Below 400px only the other language, so the text on the left keeps its room.
  const current = (code: "nl" | "fr") => (
    <span aria-current="true" className="hidden whitespace-nowrap px-1 text-white min-[400px]:inline">
      {code === "fr" && <FrenchFlag />}
      {code.toUpperCase()}
    </span>
  );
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
      className="whitespace-nowrap px-1 text-white/90 underline underline-offset-4 transition-colors hover:text-accent-bright"
    >
      {code === "fr" && <FrenchFlag />}
      {code.toUpperCase()}
    </a>
  );
  return (
    <div className="flex h-full shrink-0 items-center text-[13px] font-bold desk:text-sm">
      {lang === "nl" ? current("nl") : other("nl", "Nederlands")}
      <span aria-hidden className="hidden text-white/40 min-[400px]:inline">|</span>
      {lang === "fr" ? current("fr") : other("fr", "Français")}
    </div>
  );
}
