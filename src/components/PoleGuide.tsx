import Link from "next/link";
import { ArrowRight, Calculator } from "lucide-react";
import { ADVISED_POST_LENGTH, HIGH_FENCE_FROM_CM, HIGH_FENCE_POST_SPACING_M, POST_SPACING_M } from "@/lib/calculator-pricing";

/*
 * "Welke paal bij welk hekwerk?" above the price list of the kastanje palen
 * (Xander, Dec 2026). The same rule the calculator uses (src/lib/calculator-pricing.ts),
 * so the page and the calculator never disagree.
 */
const meters = (cm: number) => `${(cm / 100).toLocaleString("nl-BE", { minimumFractionDigits: 2 })} m`;
const spacing = (m: number) => `${m.toLocaleString("nl-BE", { minimumFractionDigits: 2 })} m`;

export function PoleGuide() {
  return (
    <section aria-labelledby="paalkeuze" className="mt-5 rounded-card border border-line bg-white p-4 sm:p-5">
      <h2 id="paalkeuze" className="font-display text-lg font-semibold">Welke paal bij welk hekwerk?</h2>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
        {ADVISED_POST_LENGTH.map(([fence, post]) => (
          <div key={fence} className="rounded-lg bg-ground px-3 py-2">
            <dt className="text-ink/60">Hekwerk {fence} cm</dt>
            <dd className="font-semibold text-ink">
              Paal {post} cm{fence === 150 && <span className="block text-xs font-normal text-ink/60">250 cm is steviger</span>}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm leading-6 text-ink/70">
        Reken één paal per {spacing(POST_SPACING_M)} (vanaf {meters(HIGH_FENCE_FROM_CM)} hoog: per {spacing(HIGH_FENCE_POST_SPACING_M)}), plus één aan het
        einde. Wij raden palen van ø 8–10 cm aan.
      </p>
      <Link href="/calculator/" className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-deep">
        <Calculator aria-hidden className="h-4 w-4" /> Laat de calculator alles uitrekenen <ArrowRight aria-hidden className="h-4 w-4" />
      </Link>
    </section>
  );
}
