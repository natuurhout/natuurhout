import type { Metadata } from "next";
import Image from "next/image";
import { Clock, Mail, MapPin, Navigation, Phone, Smartphone, Truck } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import { HolidayHours } from "@/components/Holiday";
import OpeningStatus from "@/components/OpeningStatus";
import { WhatsAppIcon } from "@/components/WhatsApp";
import { ADDRESS, EMAIL, MOBILE, PHONE, WHATSAPP, whatsAppHref } from "@/lib/contact";
import { translate } from "@/lib/i18n";
import { HOURS_TEXT } from "@/lib/opening-hours";
import { siteUrl } from "@/lib/site";

const TITLE = "Contact | Natuurhout";
const DESCRIPTION = "Une question sur nos clôtures, portillons ou piquets, la livraison ou la pose\u00a0? Écrivez-nous par e-mail ou via le formulaire. Retrait à Zele.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${siteUrl}/fr/contact/` },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${siteUrl}/fr/contact/`, locale: "fr_BE", type: "website" },
};

// By mail first: that is how Natuurhout prefers to answer in French (Xander, Dec 2026).
const channels = [
  { icon: Mail, label: "E-mail", value: EMAIL.label, href: EMAIL.href, note: "De préférence, pour une réponse en français" },
  { icon: WhatsAppIcon, label: "WhatsApp", value: WHATSAPP.label, href: whatsAppHref("fr"), note: "Pratique pour envoyer des photos", external: true },
  { icon: Phone, label: "Téléphone", value: PHONE.label, href: PHONE.href, note: "Pendant les heures d’ouverture" },
  { icon: Smartphone, label: "GSM", value: MOBILE.label, href: MOBILE.href, note: "Pendant les heures d’ouverture" },
];

export default function FrenchContact() {
  return (
    <div className="mx-auto w-full max-w-[80rem] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <header className="max-w-3xl">
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-deep">
          <span aria-hidden className="h-px w-8 bg-accent" />
          Entreprise familiale à Zele
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">Contact</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink/75">
          Une question sur nos bois, la pose d’une clôture, la livraison ou autre chose&nbsp;? Écrivez-nous de préférence par e-mail&nbsp;: nous vous
          répondons en français dès que possible.
        </p>
        <OpeningStatus className="mt-4" />
      </header>

      <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {channels.map(({ icon: Icon, label, value, href, note, external }) => (
          <li key={label}>
            <a
              href={href}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group flex h-full items-start gap-4 rounded-card border border-line bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-lg hover:shadow-ink/10"
            >
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${label === "WhatsApp" ? "bg-[#25d366]/15 text-[#128c43]" : "bg-accent/10 text-accent-deep"}`}>
                <Icon aria-hidden className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-ink/50">{label}</span>
                <span className="mt-0.5 block truncate font-semibold text-ink group-hover:text-accent-deep">{value}</span>
                <span className="mt-0.5 block text-sm text-ink/60">{note}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
        <section aria-labelledby="question">
          <h2 id="question" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Posez votre question ou demandez un prix</h2>
          <p className="mt-2 text-ink/65">Écrivez brièvement votre question, nous vous répondons par e-mail.</p>
          <div className="mt-6">
            <ContactForm />
          </div>
        </section>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="overflow-hidden rounded-card border border-line bg-white">
            <div className="relative aspect-[16/9] bg-brand-soft">
              <Image src="/fotos/kastanje-hekwerk-natuurhout.jpg" alt="Ganivelles en châtaignier de Natuurhout" fill sizes="(max-width: 1024px) 100vw, 30vw" className="object-cover" />
            </div>
            <div className="p-5">
              <p className="flex items-center gap-2 font-display text-lg font-bold">
                <MapPin aria-hidden className="h-5 w-5 text-accent" /> Retrait à Zele
              </p>
              <address className="mt-2 not-italic leading-7 text-ink/80">
                Natuurhout
                <br />
                {ADDRESS.street}
                <br />
                {ADDRESS.city}, Belgique
              </address>
              <a
                href={ADDRESS.maps}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-dark px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-deep"
              >
                <Navigation aria-hidden className="h-4 w-4" /> Itinéraire
              </a>
              <p className="mt-4 text-sm leading-6 text-ink/65">Prévenez-nous par e-mail, votre commande sera prête. Nous vous aidons volontiers à charger.</p>
            </div>
          </div>

          <HolidayHours />

          <div id="openingsuren" className="scroll-mt-28 rounded-card border border-line bg-white p-5">
            <p className="flex items-center gap-2 font-display text-lg font-bold">
              <Clock aria-hidden className="h-5 w-5 text-accent" /> Heures d’ouverture
            </p>
            <dl className="mt-3 divide-y divide-line text-[15px]">
              {HOURS_TEXT.map((row) => (
                <div key={row.days} className="flex justify-between gap-4 py-2">
                  <dt className="text-ink/70">{translate("fr", row.days)}</dt>
                  <dd className="font-semibold text-ink">{translate("fr", row.hours)}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex gap-3 rounded-card bg-brand-dark p-5 text-sm leading-6 text-white/80">
            <Truck aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-accent-bright" />
            <p>
              <strong className="text-white">Vous préférez être livré&nbsp;?</strong> Nous livrons nous-mêmes dans toute la Belgique. Ce qui est en stock est
              chez vous dans la semaine.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
