"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays } from "lucide-react";
import { HOLIDAY_NOTICE, holidayNoticeShown } from "@/lib/opening-hours";
import { localHref, translate, translator } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/use-lang";

/*
 * The holiday notice (HOLIDAY_NOTICE in src/lib/opening-hours.ts). Like the deals,
 * it renders only in the browser and only in its period, so it appears and
 * disappears on time without a new build.
 */
function useHolidayNotice(): boolean {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const check = () => setShown(holidayNoticeShown(new Date()));
    check();
    const timer = window.setInterval(check, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return shown;
}

/** Strip above the header on every page. */
export function HolidayBanner() {
  const lang = useLang();
  const t = translator(lang);
  if (!useHolidayNotice()) return null;
  return (
    <Link
      href={localHref(lang, "/contact/#openingsuren")}
      className="block bg-brand-dark px-4 py-2 text-center text-[13px] leading-5 text-white hover:bg-black sm:text-sm"
    >
      <CalendarDays aria-hidden className="mr-1.5 inline h-4 w-4 -translate-y-px text-accent-bright" />
      <strong>{translate(lang, HOLIDAY_NOTICE.title)}</strong> {translate(lang, HOLIDAY_NOTICE.short)}:{" "}
      <span className="hidden md:inline">{t("do 24/12 en wo 30/12 open tot 12:00, gesloten 25–26/12 en 31/12–3/1.")}</span>{" "}
      <span className="whitespace-nowrap underline decoration-white/40 underline-offset-2">{t("Bekijk de uren")}</span>
      <ArrowRight aria-hidden className="ml-1 inline h-3.5 w-3.5 -translate-y-px" />
    </Link>
  );
}

/** The exceptions in full: the contact page and the pickup information after checkout. */
export function HolidayHours({ className = "" }: { className?: string }) {
  const lang = useLang();
  if (!useHolidayNotice()) return null;
  return (
    <div className={`rounded-card border border-accent/30 bg-accent/5 p-5 ${className}`}>
      <p className="flex items-center gap-2 font-display text-lg font-bold">
        <CalendarDays aria-hidden className="h-5 w-5 text-accent" /> {translate(lang, "Openingsuren feestdagen")}
      </p>
      <dl className="mt-3 divide-y divide-line text-[15px]">
        {HOLIDAY_NOTICE.rows.map((row) => (
          <div key={row.days} className="flex justify-between gap-4 py-2">
            <dt className="text-ink/70">{translate(lang, row.days)}</dt>
            <dd className={`shrink-0 text-right font-semibold ${row.hours === "Gesloten" ? "text-accent-deep" : "text-ink"}`}>{translate(lang, row.hours)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm font-medium text-ink/80">{translate(lang, HOLIDAY_NOTICE.wish)}</p>
    </div>
  );
}

/** Box in the homepage hero, under the buttons (like the deal box). */
export function HolidayHeroBox() {
  const lang = useLang();
  const t = translator(lang);
  if (!useHolidayNotice()) return null;
  return (
    <Link
      href={localHref(lang, "/contact/#openingsuren")}
      className="group mt-8 flex max-w-xl flex-wrap items-center gap-x-6 gap-y-3 rounded-card border border-accent/60 bg-black/45 p-5 text-white backdrop-blur-sm transition-colors hover:border-accent hover:bg-black/55"
    >
      <span className="min-w-0 flex-1 basis-64">
        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent-bright">
          <CalendarDays aria-hidden className="h-4 w-4" /> {t("Kerst en Nieuwjaar")}
        </span>
        <span className="mt-1.5 block font-display text-2xl font-bold leading-snug">{translate(lang, HOLIDAY_NOTICE.title)}</span>
        <span className="mt-1 block text-sm leading-6 text-white/80">
          {t(
            "Do 24 en wo 30 december open tot 12:00. Gesloten op 25 en 26 december en van 31 december t.e.m. 3 januari. Vanaf maandag 4 januari weer gewoon open.",
          )}
        </span>
      </span>
      <span className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-colors group-hover:bg-accent group-hover:text-white">
        {t("Alle uren")} <ArrowRight aria-hidden className="h-4 w-4" />
      </span>
    </Link>
  );
}
