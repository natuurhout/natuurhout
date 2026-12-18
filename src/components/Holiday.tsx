"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays } from "lucide-react";
import { HOLIDAY_NOTICE, holidayNoticeShown } from "@/lib/opening-hours";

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
  if (!useHolidayNotice()) return null;
  return (
    <Link
      href="/contact/#openingsuren"
      className="block bg-brand-dark px-4 py-2 text-center text-[13px] leading-5 text-white hover:bg-black sm:text-sm"
    >
      <CalendarDays aria-hidden className="mr-1.5 inline h-4 w-4 -translate-y-px text-accent-bright" />
      <strong>{HOLIDAY_NOTICE.title}</strong> {HOLIDAY_NOTICE.short}:{" "}
      <span className="hidden md:inline">wo 23/12 en wo 30/12 open tot 12:00, gesloten 24–26/12 en 31/12–3/1.</span>{" "}
      <span className="whitespace-nowrap underline decoration-white/40 underline-offset-2">Bekijk de uren</span>
      <ArrowRight aria-hidden className="ml-1 inline h-3.5 w-3.5 -translate-y-px" />
    </Link>
  );
}

/** The exceptions in full: the contact page and the pickup information after checkout. */
export function HolidayHours({ className = "" }: { className?: string }) {
  if (!useHolidayNotice()) return null;
  return (
    <div className={`rounded-card border border-accent/30 bg-accent/5 p-5 ${className}`}>
      <p className="flex items-center gap-2 font-display text-lg font-bold">
        <CalendarDays aria-hidden className="h-5 w-5 text-accent" /> Openingsuren feestdagen
      </p>
      <dl className="mt-3 divide-y divide-line text-[15px]">
        {HOLIDAY_NOTICE.rows.map((row) => (
          <div key={row.days} className="flex justify-between gap-4 py-2">
            <dt className="text-ink/70">{row.days}</dt>
            <dd className={`shrink-0 text-right font-semibold ${row.hours === "Gesloten" ? "text-accent-deep" : "text-ink"}`}>{row.hours}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm font-medium text-ink/80">{HOLIDAY_NOTICE.wish}</p>
    </div>
  );
}
