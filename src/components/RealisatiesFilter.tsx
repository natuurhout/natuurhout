"use client";

import { useState } from "react";
import { RealisatieCards } from "@/components/Realisaties";
import type { Kind, Realisatie } from "@/lib/realisaties";

type Item = Realisatie & { kinds: Kind[] };

/**
 * /onze-realisaties/: the project cards with a filter per product. A list at
 * the side from lg up; on a phone a row of chips that scrolls sideways. The
 * static page shows every project (the audit reads it before any filter).
 */
export default function RealisatiesFilter({ items, filters }: { items: Item[]; filters: { kind: Kind; label: string }[] }) {
  const [active, setActive] = useState<Kind | null>(null);
  const options = [
    { kind: null, label: "Alle realisaties", count: items.length },
    ...filters
      .map((filter) => ({ ...filter, count: items.filter((item) => item.kinds.includes(filter.kind)).length }))
      .filter((filter) => filter.count > 0),
  ];
  const shown = active ? items.filter((item) => item.kinds.includes(active)) : items;

  return (
    <div className="mt-8 lg:grid lg:grid-cols-[15rem_1fr] lg:items-start lg:gap-8">
      <nav aria-label="Filter op product" className="lg:sticky lg:top-24">
        <p className="mb-2 hidden text-xs font-semibold uppercase tracking-wide text-ink/50 lg:block">Filter op product</p>
        <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-0 lg:pb-0">
          {options.map((option) => {
            const on = option.kind === active;
            return (
              <li key={option.label} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setActive(option.kind)}
                  className={`flex w-full items-center justify-between gap-3 whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-colors lg:rounded-lg lg:border-transparent lg:px-3 ${
                    on
                      ? "border-accent-deep bg-accent-deep text-white lg:border-transparent"
                      : "border-line bg-white text-ink/80 hover:border-ink/30 lg:bg-transparent lg:hover:bg-white"
                  }`}
                >
                  {option.label}
                  <span className={`text-xs ${on ? "text-white/80" : "text-ink/40"}`}>{option.count}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-4 lg:mt-0">
        <p aria-live="polite" className="sr-only">
          {shown.length} realisaties
        </p>
        <RealisatieCards items={shown} columns={3} />
      </div>
    </div>
  );
}
