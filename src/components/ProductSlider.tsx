"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import type { Product } from "@/lib/catalog";
import { localHref, translate, translator } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/use-lang";

/*
 * One collection rail on the homepage. Native scroll-snap does the moving, so
 * it works without JS and stays a plain swipe on touch; the arrows are
 * progressive enhancement and sit inside the header row rather than floating
 * over it, where they used to cover the "Alles bekijken" link.
 *
 * The homepage curates its sections so each holds enough products to fill a
 * row; a rail with one card would leave three empty columns beside it.
 */

export default function ProductSlider({
  products,
  title: dutchTitle,
  href,
}: {
  products: Product[];
  title: string;
  href: string;
}) {
  const lang = useLang();
  const t = translator(lang);
  const title = translate(lang, dutchTitle);
  const trackRef = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);

  const sync = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    setAtStart(track.scrollLeft <= 1);
    setAtEnd(track.scrollLeft >= max - 1);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(track);
    return () => observer.disconnect();
  }, [sync]);

  function page(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth * 0.9, behavior: "smooth" });
  }

  const overflows = !(atStart && atEnd);
  const arrowClass =
    "rounded-full border border-line bg-white p-2 text-ink/60 transition-colors hover:border-accent hover:text-accent disabled:opacity-35 disabled:hover:border-line disabled:hover:text-ink/60";

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h3 className="font-display text-xl font-semibold text-ink">{title}</h3>
        <div className="flex items-center gap-3">
          <Link href={localHref(lang, href)} className="text-sm font-medium text-accent hover:text-accent-deep">
            {`${t("Alles bekijken")} →`}
          </Link>
          {overflows && (
            <div className="hidden gap-2 sm:flex">
              <button
                type="button"
                onClick={() => page(-1)}
                disabled={atStart}
                aria-label={`${title}: ${t("vorige producten")}`}
                className={arrowClass}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => page(1)}
                disabled={atEnd}
                aria-label={`${title}: ${t("volgende producten")}`}
                className={arrowClass}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div
        ref={trackRef}
        onScroll={sync}
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0"
      >
        {products.map((product) => (
          <div
            key={product.handle}
            className="w-[60%] shrink-0 snap-start sm:w-[38%] lg:w-[23.5%]"
          >
            <ProductCard product={product} lang={lang} />
          </div>
        ))}
      </div>
    </div>
  );
}
