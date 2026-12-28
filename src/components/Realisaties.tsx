import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Realisatie } from "@/lib/realisaties";

/** "Zo ziet het eruit bij onze klanten": customer projects with this product. */
export default function Realisaties({
  items,
  title = "Zo ziet het eruit bij onze klanten",
  intro = "Realisaties met dit product, geplaatst door Natuurhout.",
  allLink = true,
  className = "mt-16 border-t border-line pt-10",
  heading = "h2",
}: {
  items: Realisatie[];
  title?: string;
  intro?: string;
  allLink?: boolean;
  className?: string;
  /** "p" where the block comes before the page's own h1. */
  heading?: "h2" | "p";
}) {
  if (!items.length) return null;
  const Heading = heading;
  return (
    <section className={className} aria-labelledby="realisaties-titel">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Heading id="realisaties-titel" className="font-display text-2xl font-semibold">
            {title}
          </Heading>
          <p className="mt-1 text-sm text-ink/60">{intro}</p>
        </div>
        {allLink && (
          <Link href="/onze-realisaties/" className="text-sm font-medium text-accent hover:text-accent-deep">
            Alle realisaties →
          </Link>
        )}
      </div>
      <RealisatieCards items={items} className="mt-6" />
    </section>
  );
}

/** The project cards: photo with the title under it. */
export function RealisatieCards({ items, className = "", columns = 4 }: { items: Realisatie[]; className?: string; columns?: 3 | 4 }) {
  return (
    <ul className={`${className} grid grid-cols-2 gap-4 sm:gap-5 ${columns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
      {items.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lg hover:shadow-ink/10"
          >
            <span className="relative block aspect-[4/3] overflow-hidden bg-brand-soft/50">
              <Image
                src={item.image}
                alt={item.alt}
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
              />
            </span>
            <span className="flex flex-1 items-start justify-between gap-2 p-3.5 text-sm font-semibold leading-snug text-ink group-hover:text-accent-deep">
              {item.title}
              <ArrowRight aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-ink/30 transition-colors group-hover:text-accent" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** "Project Ninove – Kastanje hekwerk & premium poort" → ["Ninove", "Kastanje hekwerk & premium poort"]. */
function splitTitle(title: string): [string, string] {
  const m = /^Project\s+(.+?)\s+[–-]\s+(.+)$/.exec(title);
  return m ? [m[1], m[2]] : ["", title];
}

/**
 * Homepage: the newest project large, the next ones as compact rows beside it
 * (under it on a phone, where each row is one easy tap).
 */
export function RealisatiesFeature({ items, className = "pt-16" }: { items: Realisatie[]; className?: string }) {
  const [first, ...rest] = items;
  if (!first) return null;
  const [place, what] = splitTitle(first.title);
  return (
    <section className={className} aria-labelledby="realisaties-home">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            <span aria-hidden className="h-px w-8 bg-accent" />
            Realisaties
          </p>
          <h2 id="realisaties-home" className="mt-3 font-display text-3xl font-bold tracking-tight">
            Zo ziet het eruit bij onze klanten
          </h2>
        </div>
        {/* On a phone the button under the list does this. */}
        <Link href="/onze-realisaties/" className="hidden text-sm font-medium text-accent hover:text-accent-deep sm:inline">
          Alle realisaties →
        </Link>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-5">
        <Link href={first.href} className="group relative block overflow-hidden rounded-card bg-brand-dark">
          <span className="relative block aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[420px]">
            <Image
              src={first.image}
              alt={first.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </span>
          <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
          <span className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
            <span className="inline-block rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold">Nieuw{place ? ` · ${place}` : ""}</span>
            <span className="mt-2 block font-display text-xl font-bold leading-snug sm:text-2xl">{what}</span>
            {first.summary && <span className="mt-1 hidden max-w-xl text-sm leading-6 text-white/80 sm:block">{first.summary}</span>}
            <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold">
              Bekijk het project <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </span>
        </Link>

        {rest.length > 0 && (
          <ul className="grid content-start gap-3">
            {rest.map((item) => {
              const [p, w] = splitTitle(item.title);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group flex items-center gap-3.5 overflow-hidden rounded-card border border-line bg-white p-2.5 pr-4 transition-colors hover:border-brand/30"
                  >
                    <span className="relative block h-20 w-28 shrink-0 overflow-hidden rounded-[10px] bg-brand-soft/50 sm:h-24 sm:w-36">
                      <Image src={item.image} alt={item.alt} fill sizes="150px" className="object-cover transition-transform duration-500 group-hover:scale-[1.06]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      {p && <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-accent-deep">{p}</span>}
                      <span className="mt-0.5 block text-[15px] font-semibold leading-snug text-ink group-hover:text-accent-deep">{w}</span>
                    </span>
                    <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-ink/30 transition-colors group-hover:text-accent" />
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href="/onze-realisaties/"
                className="flex items-center justify-center gap-2 rounded-card border border-dashed border-brand/30 px-4 py-3.5 text-sm font-semibold text-accent-deep transition-colors hover:border-accent hover:bg-white"
              >
                Bekijk alle realisaties <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
            </li>
          </ul>
        )}
      </div>
    </section>
  );
}
