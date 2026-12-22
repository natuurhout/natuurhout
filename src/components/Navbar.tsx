import Image from "next/image";
import Link from "next/link";
import { Check, Mail, Phone, Star } from "lucide-react";
import LanguageSwitch from "@/components/LanguageSwitch";
import MainNav from "@/components/MainNav";
import OpeningStatus from "@/components/OpeningStatus";
import SearchBox from "@/components/SearchBox";
import { EMAIL, GOOGLE_REVIEWS, MOBILE, PHONE } from "@/lib/contact";
import { promotions } from "@/lib/catalog";
import { searchIndex } from "@/lib/search";
import { localHref, translator, type Lang } from "@/lib/i18n";
import { FR_LIVE } from "@/lib/i18n/routes";

// Natuurhout's strengths (Xander): family business for about 15 years, a big
// stock and quick delivery, deliveries done by themselves, help loading and
// advice. All rotate on small screens; side by side, the third shows from
// 1280px and the fourth from 1440px, where they fit next to the opening hours.
const usps = ["Familiebedrijf · 15 jaar ervaring", "Op voorraad: binnen de week geleverd", "Eigen levering in heel België", "Hulp bij inladen en advies"] as const;

const box = "flex items-center gap-3 rounded-xl border border-line bg-white p-1.5 transition-colors";
const iconCircle = "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg";

/*
 * Three-part header, as on the original Natuurhout site: trust strip (Google
 * score, USPs, opening hours), logo row (search and contact boxes), dark
 * navigation. The whole header is sticky with a negative top equal
 * to the height of the first two rows (36px on mobile; 40 + 84px from 992px),
 * so those rows scroll away and only the navigation bar stays on screen.
 * Keep the heights below and the -top values in step.
 */
export default function Navbar({ lang }: { lang: Lang }) {
  const t = translator(lang);
  const rating = GOOGLE_REVIEWS.rating.toLocaleString(`${lang}-BE`);
  const searchItems = searchIndex(lang);
  return (
    <header className="sticky -top-9 z-40 desk:-top-[124px]">
      <div className="bg-brand text-white">
        <div className="mx-auto flex h-9 max-w-[1400px] items-center justify-between gap-2 px-4 sm:px-6 desk:h-10 desk:gap-6 lg:px-8">
          {/* Google score and USPs: one at a time on small screens (rotating), all from 992px. */}
          <ul className="usp-rotate text-[13px] font-semibold desk:text-sm">
            <li>
              <a
                href={GOOGLE_REVIEWS.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${rating} ${t("op 5 sterren op Google")}`}
                className="inline-flex items-center gap-2 text-white transition-colors hover:text-accent-bright"
              >
                <span aria-hidden className="flex">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} className={`h-3.5 w-3.5 ${i < Math.round(GOOGLE_REVIEWS.rating) ? "fill-[#fbbc04] text-[#fbbc04]" : "text-white/40"}`} />
                  ))}
                </span>
                <span>{rating} {t("op Google")}</span>
              </a>
            </li>
            {usps.map((usp, i) => (
              <li key={usp} className={i === 2 ? "usp-lg" : i === 3 ? "usp-wide" : undefined}>
                <Check aria-hidden className="h-4 w-4 shrink-0 stroke-[3] text-accent-bright" />
                {t(usp)}
              </li>
            ))}
          </ul>
          <div className="flex h-full shrink-0 items-center gap-5">
            <OpeningStatus dark className="hidden shrink-0 desk:inline-flex" />
            {FR_LIVE && <LanguageSwitch />}
          </div>
        </div>
      </div>

      <div className="hidden bg-white desk:block">
        <div className="mx-auto flex h-[84px] max-w-[1400px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <Link href={localHref(lang, "/")} aria-label={t("Natuurhout home")} className="shrink-0">
            <Image
              src="/logo-natuurhout.png"
              alt="Natuurhout"
              width={557}
              height={107}
              className="h-auto w-[220px] xl:w-[260px]"
              preload
            />
          </Link>
          <SearchBox items={searchItems} className="w-full max-w-[420px]" />

          {/* Contact boxes: phone and mobile, email (Xander, Dec 2026: no WhatsApp box). */}
          <div className="flex shrink-0 items-center gap-2.5">
            <div className={`${box} pr-3.5`}>
              <span aria-hidden className={`${iconCircle} bg-accent/10 text-accent-deep`}>
                <Phone className="h-[18px] w-[18px]" />
              </span>
              <span className="flex flex-col leading-tight">
                <a href={PHONE.href} className="text-[15px] font-bold text-ink hover:text-accent-deep">
                  <span className="sr-only">{t("Telefoon:")} </span>
                  {PHONE.label}
                </a>
                <a href={MOBILE.href} className="mt-0.5 text-[13px] font-medium text-ink/60 hover:text-accent-deep">
                  {t("Gsm")} {MOBILE.label}
                </a>
              </span>
            </div>
            {/* Email: an envelope in the same box as the phone (WhatsApp has its own button on every page). */}
            <a href={EMAIL.href} title={`${t("Mail ons:")} ${EMAIL.label}`} className={`${box} hover:border-accent ${lang === "fr" ? "pr-3.5" : ""}`}>
              <span aria-hidden className={`${iconCircle} bg-accent/10 text-accent-deep`}>
                <Mail className="h-[18px] w-[18px]" />
              </span>
              {lang === "fr" ? (
                // French-speaking customers: preferably by email (Xander, 22 Dec 2026).
                <span className="flex flex-col leading-tight">
                  <span className="text-[15px] font-bold text-ink">E-mail</span>
                  <span className="mt-0.5 text-[13px] font-medium text-ink/60">de préférence</span>
                </span>
              ) : (
                <span className="sr-only">Mail ons: {EMAIL.label}</span>
              )}
            </a>
          </div>
        </div>
      </div>

      <MainNav searchItems={searchItems} promoCount={promotions().length} />
    </header>
  );
}
