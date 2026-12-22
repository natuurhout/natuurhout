import localFont from "next/font/local";
import type { ReactNode } from "react";
import ClickTracking from "@/components/ClickTracking";
import CookieConsent from "@/components/CookieConsent";
import { DealBanner } from "@/components/Deal";
import Footer from "@/components/Footer";
import { HolidayBanner } from "@/components/Holiday";
import Navbar from "@/components/Navbar";
import VisitCounter from "@/components/VisitCounter";
import WhatsAppFloat from "@/components/WhatsApp";
import type { Lang } from "@/lib/i18n";
import "@/app/globals.css";

// Figtree (body) and Fraunces (headings), both SIL Open Font License — see
// public/fonts/*-LICENSE-OFL.txt. Self-hosted variable fonts (latin subset,
// from Fontsource): no request to Google, one file per style. Fraunces
// carries the optical-size axis, so headings get finer detail when large and
// sturdier strokes when small (mobile).
const figtree = localFont({
  src: [
    {
      path: "../../public/fonts/Figtree-Variable.woff2",
      weight: "300 900",
      style: "normal",
    },
    {
      path: "../../public/fonts/Figtree-VariableItalic.woff2",
      weight: "300 900",
      style: "italic",
    },
  ],
  variable: "--font-sans",
  display: "swap",
});

const fraunces = localFont({
  src: [
    {
      path: "../../public/fonts/Fraunces-Variable.woff2",
      weight: "100 900",
      style: "normal",
    },
    {
      path: "../../public/fonts/Fraunces-VariableItalic.woff2",
      weight: "100 900",
      style: "italic",
    },
  ],
  variable: "--font-display",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

/** The whole document around a page: one for each root layout (Dutch, French) and the 404 page. */
export default function SiteShell({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={`${lang}-BE`} className={`${figtree.variable} ${fraunces.variable}`}>
      <body className="bg-ground font-sans text-ink antialiased">
        {/* Deal texts exist in Dutch only (src/components/Deal.tsx). */}
        {lang === "nl" && <DealBanner />}
        <HolidayBanner />
        <Navbar lang={lang} />
        <main>{children}</main>
        <Footer lang={lang} />
        <WhatsAppFloat lang={lang} />
        <CookieConsent />
        <ClickTracking />
        <VisitCounter />
      </body>
    </html>
  );
}
