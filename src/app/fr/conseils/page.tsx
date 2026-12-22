import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import { TIPS_FR, tipHref } from "@/lib/artikels/fr";
import { siteUrl } from "@/lib/site";

const TITLE = "Conseils & idées sur le châtaignier et les clôtures | Natuurhout";
const DESCRIPTION = "Poser une clôture en châtaignier, choisir et traiter le bois, exemples de ferrures\u00a0: les conseils pratiques de Natuurhout à Zele.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${siteUrl}/fr/conseils/` },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${siteUrl}/fr/conseils/`, locale: "fr_BE", type: "website" },
};

export default function FrenchTips() {
  return (
    <div className="mx-auto w-full max-w-[80rem] px-4 py-12 sm:px-6 lg:px-10">
      <SectionHeading as="h1" kicker="Natuurhout">Conseils &amp; idées</SectionHeading>
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {TIPS_FR.map((tip) => (
          <li key={tip.slug}>
            <Link href={tipHref(tip)} className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-white transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/10">
              <span className="relative block aspect-[16/9] overflow-hidden bg-brand-soft/50">
                <Image src={tip.image.src} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              </span>
              <span className="flex flex-1 flex-col p-5">
                <span className="font-display text-lg font-semibold leading-snug text-ink group-hover:text-accent-deep">{tip.title}</span>
                <span className="mt-2 text-sm leading-6 text-ink/70">{tip.summary}</span>
                <span className="mt-auto pt-4 text-sm font-semibold text-accent-deep">Lire la suite →</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
