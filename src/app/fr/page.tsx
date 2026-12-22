import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { localHref, translate } from "@/lib/i18n";
import { groupHref, productMenu } from "@/lib/navigation";
import { siteUrl } from "@/lib/site";

// shortcut: only the product groups, until the French homepage is made (the step after the base).
export const metadata: Metadata = {
  title: "Spécialiste du bois naturel | Natuurhout",
  description: "Clôtures, portillons, piquets et panneaux de jardin en châtaignier, robinier et noisetier, depuis Zele.",
  alternates: { canonical: `${siteUrl}/fr/` },
};

export default function FrenchHome() {
  return (
    <div className="mx-auto w-full max-w-[60rem] px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Spécialiste du bois naturel</h1>
      <p className="mt-3 max-w-2xl leading-7 text-ink/75">Clôtures, portillons, piquets et panneaux de jardin en châtaignier, robinier et noisetier.</p>
      <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {productMenu.map((group) => (
          <li key={group.slug}>
            <Link
              href={localHref("fr", groupHref(group))}
              className="flex items-center justify-between gap-3 rounded-card border border-line bg-white px-5 py-4 font-semibold text-ink transition-colors hover:border-accent hover:text-accent-deep"
            >
              {translate("fr", group.title)}
              <ArrowRight aria-hidden className="h-4 w-4 text-accent" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
