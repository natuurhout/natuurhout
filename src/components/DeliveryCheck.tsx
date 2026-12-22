"use client";

import { useCallback, useEffect, useState } from "react";
import { Store, Truck } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import { useT } from "@/lib/i18n/use-t";

/** "€135" for whole euros, "€12,50" otherwise. */
const euroShort = (n: number) => `€${Number.isInteger(n) ? String(n) : n.toFixed(2).replace(".", ",")}`;

/*
 * Delivery for a basket and a postcode, from the Worker (/api/afrekenen/prijs/,
 * worker/shop/delivery.ts): the price, or why there is no delivery. Each
 * distance has a minimum order value: below it delivery cannot be chosen
 * (the option is greyed out) and DeliveryMinimum shows how much is missing,
 * with a progress bar; past the maximum distance only pickup is possible.
 * Pickup in Zele always is. Used by the winkelmandje's order form and by
 * /afrekenen/, as soon as the postcode is known; it follows the basket live.
 */

export type DeliveryResult = {
  subtotal: number;
  delivery: { ok: boolean; price: number; label: string; km: number | null; reason: string } | null;
  deliverable: boolean;
  /** The band's minimum order value for delivery, and what is still missing (0 = reached). */
  minimum: number | null;
  short: number;
  /** Below the minimum: the delivery price once the order reaches it (null: unknown). */
  atMinimum?: number | null;
};

/**
 * POST /api/afrekenen/prijs/, tried a second time after a short pause when it
 * fails (not when aborted). Throws the HTTP status (0: no connection).
 */
export async function postPrice<T>(body: unknown, signal: AbortSignal): Promise<T> {
  let status = 0;
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 1200));
    if (signal.aborted) break;
    // Never wait for ever: an attempt that gets no answer in 12 s counts as failed.
    const own = new AbortController();
    const stop = () => own.abort();
    signal.addEventListener("abort", stop);
    const timer = setTimeout(stop, 12000);
    try {
      const r = await fetch("/api/afrekenen/prijs/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: own.signal,
        cache: "no-store",
      });
      if (r.ok) return (await r.json()) as T;
      status = r.status;
    } catch (error) {
      if (signal.aborted) break;
      status = 0;
      void error;
    } finally {
      clearTimeout(timer);
      signal.removeEventListener("abort", stop);
    }
  }
  throw new PriceError(signal.aborted ? -1 : status);
}
export class PriceError extends Error {
  constructor(public status: number) {
    super(`price ${status}`);
  }
}

/** Why a price could not be fetched, for the customer. */
export const priceFailure = (status: number) =>
  `Dat lukte niet${status > 0 ? ` (fout ${status})` : " (geen verbinding)"}. Probeer opnieuw of bel ons.`;

export type DeliveryQuoteState = {
  /** null while unknown (no 4-digit postcode yet, or the first answer is on its way). */
  result: DeliveryResult | null;
  /** The HTTP status of the last failed attempt (0: no connection), or null. */
  failed: number | null;
  retry: () => void;
};

/** Asks the Worker for delivery to `postcode` (4 digits) for these lines. */
export function useDeliveryQuote(lines: { id: number; qty: number }[], postcode: string, city: string, enabled = true): DeliveryQuoteState {
  const [result, setResult] = useState<DeliveryResult | null>(null);
  const [failed, setFailed] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify(lines);
  const pc = postcode.trim();
  const ready = enabled && /^\d{4}$/.test(pc) && lines.length > 0;

  useEffect(() => {
    if (!ready) {
      setResult(null);
      setFailed(null);
      return;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      postPrice<DeliveryResult>({ lines: JSON.parse(key), delivery: true, postcode: pc, city: city.trim() }, ctrl.signal)
        .then((q) => {
          setResult(q);
          setFailed(null);
        })
        .catch((e: unknown) => {
          if (e instanceof PriceError && e.status >= 0) setFailed(e.status);
        });
    }, 350);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [ready, key, pc, city, attempt]);

  const retry = useCallback(() => {
    setFailed(null);
    setAttempt((n) => n + 1);
  }, []);
  // An answer for another postcode is not shown as this one's.
  const current = ready && result?.delivery?.label.startsWith(pc) ? result : null;
  return { result: current, failed: ready ? failed : null, retry };
}

/*
 * The calculator's list can hold things the webshop does not price (maatwerk,
 * a fitted postsaver, black hardware): `extra` is their value. The Worker
 * only counts webshop variants, so add it here: it can reach the minimum, and
 * then delivery costs what it would at the minimum (atMinimum).
 */
export function withExtra(result: DeliveryResult, extra: number): DeliveryResult {
  if (!(extra > 0) || !result.delivery || result.minimum === null || result.short <= 0) return extra > 0 ? { ...result, subtotal: result.subtotal + extra } : result;
  const subtotal = Math.round((result.subtotal + extra) * 100) / 100;
  const short = Math.max(0, Math.round((result.minimum - subtotal) * 100) / 100);
  const at = typeof result.atMinimum === "number" ? result.atMinimum : null;
  if (short === 0 && at !== null) {
    return { ...result, subtotal, short: 0, deliverable: true, delivery: { ...result.delivery, ok: true, price: at, reason: "" } };
  }
  const cost = at === null ? "" : at === 0 ? " en is dan gratis" : ` en kost dan ${euroShort(at)}`;
  return {
    ...result,
    subtotal,
    short,
    delivery: {
      ...result.delivery,
      reason: `Nog ${euroShort(short)} bijbestellen voor levering naar ${result.delivery.label}. Levering op deze afstand kan vanaf ${euroShort(result.minimum)}${cost}. Afhalen in Zele kan altijd.`,
    },
  };
}

/** "Dat lukte niet (fout 403). … [Opnieuw proberen]" */
export function PriceFailure({ status, onRetry, className = "" }: { status: number; onRetry: () => void; className?: string }) {
  const { t, tr } = useT();
  return (
    <p role="alert" className={`text-red-700 ${className}`}>
      {tr(priceFailure(status))}{" "}
      <button type="button" onClick={onRetry} className="font-semibold underline underline-offset-2 hover:text-ink">{t("Opnieuw proberen")}</button>
    </p>
  );
}

/** Below the band's minimum: what is missing, a progress bar, and that pickup always works. */
export function DeliveryMinimum({ result, onPickup }: { result: DeliveryResult; onPickup?: () => void }) {
  const { t, tr } = useT();
  if (result.minimum === null || result.short <= 0 || !result.delivery) return null;
  const done = Math.min(100, Math.max(0, (result.subtotal / result.minimum) * 100));
  return (
    <div role="status" className="rounded-xl border border-amber-500/40 bg-amber-50 px-4 py-3.5 text-sm leading-6 text-amber-950">
      <p className="flex gap-2">
        <Truck aria-hidden className="mt-1 h-4 w-4 shrink-0 text-amber-700" />
        <span>{tr(result.delivery.reason)}</span>
      </p>
      <div
        className="mt-3 h-2.5 overflow-hidden rounded-full bg-amber-200/70"
        role="progressbar"
        aria-label={t("Bestelbedrag tegenover het minimum voor levering")}
        aria-valuemin={0}
        aria-valuemax={result.minimum}
        aria-valuenow={result.subtotal}
      >
        <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${done}%` }} />
      </div>
      <p className="mt-1.5 flex justify-between text-xs font-medium text-amber-900/80">
        <span className="tabular-nums">
          {euroShort(result.subtotal)} / {euroShort(result.minimum)}
        </span>
        <span>{t("nog {0}", euroShort(result.short))}</span>
      </p>
      {onPickup && (
        <button type="button" onClick={onPickup} className="mt-2.5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-deep underline underline-offset-2 hover:text-ink">
          <Store aria-hidden className="h-4 w-4" />{" "}{t("Kies afhalen in Zele")}</button>
      )}
    </div>
  );
}

/** One line for any other answer: the delivery price, or why there is no delivery. */
export function DeliveryLine({ result }: { result: DeliveryResult }) {
  const { t, tr, rich } = useT();
  const d = result.delivery;
  if (!d || (result.minimum !== null && result.short > 0)) return null;
  if (!d.ok) {
    const reason = d.reason || "Naar deze postcode leveren we niet via de webshop.";
    return <p className="text-sm text-red-700">{/afhalen/i.test(reason) ? tr(reason) : t("{0} Afhalen in Zele kan altijd.", tr(reason))}</p>;
  }
  return (
    <p className="text-sm text-ink/75">{rich(t("Levering naar <0>{0}</0>{1}: <1>{2}</1>", d.label, d.km !== null ? ` (± ${Math.round(d.km)} km)` : "", d.price === 0 ? t("gratis") : formatPrice(d.price)), (c) => <strong className="text-ink">{c}</strong>, (c) => <strong className="text-ink">{c}</strong>)}
    </p>
  );
}

/*
 * "Leveringskost berekenen" in the winkelmandje: a postcode (and optionally
 * the municipality) gives the delivery price for the basket right away, and
 * the minimum order value for delivery there, reached or not. `onPostcode`
 * hands the postcode on (the order form below starts from it).
 */
export function DeliveryEstimator({
  lines,
  onPostcode,
  extra = 0,
  initialPostcode = "",
  initialCity = "",
  intro,
  compact = false,
}: {
  lines: { id: number; qty: number }[];
  onPostcode?: (postcode: string, city: string) => void;
  /** Value of lines the webshop does not price (see withExtra). */
  extra?: number;
  initialPostcode?: string;
  initialCity?: string;
  intro?: string;
  /** Without its own card, heading and intro (inside a fold-out). */
  compact?: boolean;
}) {
  const { t, rich } = useT();
  const [postcode, setPostcode] = useState(initialPostcode);
  const [city, setCity] = useState(initialCity);
  const quote = useDeliveryQuote(lines, postcode, city);
  const { failed, retry } = quote;
  const result = quote.result && extra > 0 ? withExtra(quote.result, extra) : quote.result;
  const ready = /^\d{4}$/.test(postcode.trim());
  // Only request-only products (maatwerk): nothing to price, so nothing to wait for.
  const nothingPriced = lines.length === 0;
  const field =
    "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15";

  const d = result?.delivery;
  // Hand on the place that belongs to the postcode (as the Worker found it), not a stale typed one.
  // ("" when several places share the postcode and none was typed).
  const answered = Boolean(d);
  const resolved = d ? d.label.slice(postcode.trim().length).trim() : "";
  useEffect(() => {
    if (ready && answered) onPostcode?.(postcode.trim(), resolved);
  }, [ready, answered, postcode, resolved, onPostcode]);

  return (
    <section aria-labelledby={compact ? undefined : "leveringskost"} aria-label={compact ? t("Leveringskost berekenen") : undefined} className={compact ? "" : "mt-4 rounded-card border border-line bg-white p-4 sm:p-5"}>
      {!compact && (
        <>
          <h2 id="leveringskost" className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
            <Truck aria-hidden className="h-5 w-5 text-accent" />{" "}{t("Leveringskost berekenen")}</h2>
          <p className="mt-1 text-sm text-ink/60">{intro ?? t("Vul uw postcode in: u ziet meteen wat levering kost en of er een minimumbedrag geldt.")}</p>
        </>
      )}
      <div className="mt-3 grid grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-2.5">
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-ink">{t("Postcode")}</span>
          <input className={field} inputMode="numeric" maxLength={4} autoComplete="postal-code" placeholder={t("bv. 9000")} value={postcode} onChange={(e) => setPostcode(e.target.value.replace(/\D/g, ""))} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-ink">{rich(t("Gemeente <0>(optioneel)</0>"), (c) => <span className="font-normal text-ink/50">{c}</span>)}
          </span>
          <input className={field} autoComplete="address-level2" value={city} onChange={(e) => setCity(e.target.value)} />
        </label>
      </div>

      <div className="mt-3" aria-live="polite">
        {!ready ? null : nothingPriced ? (
          <p className="text-sm text-ink/65">{t("Voor deze keuze berekenen we de levering mee in de offerte.")}</p>
        ) : failed !== null && !result ? (
          <PriceFailure status={failed} onRetry={retry} className="text-sm" />
        ) : !result || !d ? (
          <p className="text-sm text-ink/55">{t("Even berekenen…")}</p>
        ) : result.short > 0 ? (
          <DeliveryMinimum result={result} />
        ) : d.ok ? (
          <div className="rounded-xl bg-brand-soft/60 px-4 py-3 text-sm leading-6 text-ink/80">
            <p className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span>{rich(t("Levering naar <0>{0}</0>{1}", d.label, d.km !== null ? ` (± ${Math.round(d.km)} km)` : ""), (c) => <strong className="text-ink">{c}</strong>)}
              </span>
              <strong className="text-lg text-ink">{d.price === 0 ? t("Gratis") : formatPrice(d.price)}</strong>
            </p>
            <p className="mt-0.5 text-ink/65">
              {result.minimum !== null ? t("Minimum voor levering hier: {0}, dat haalt u.", euroShort(result.minimum)) : t("Geen minimumbedrag voor levering hier.")}
            </p>
          </div>
        ) : (
          <DeliveryLine result={result} />
        )}
        {ready && <p className="mt-2 flex items-center gap-1.5 text-xs text-ink/55"><Store aria-hidden className="h-3.5 w-3.5" />{" "}{t("Afhalen in Zele is altijd gratis.")}</p>}
      </div>
    </section>
  );
}
