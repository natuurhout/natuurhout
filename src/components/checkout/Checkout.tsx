"use client";

import DealNote from "@/components/DealNote";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Building2, CreditCard, Landmark, Lock, ShoppingCart, Store, Trash2, Truck } from "lucide-react";
import { DeliveryLine, DeliveryMinimum, PriceError, PriceFailure, postPrice, useDeliveryQuote, type DeliveryResult } from "@/components/DeliveryCheck";
import { CHECKOUT_REMARKS_KEY, setCartQty, useCart } from "@/lib/cart";
import { bulkNote, orderTerm } from "@/lib/made-to-order";
import { formatPrice } from "@/lib/catalog";
import { ADDRESS, PHONE } from "@/lib/contact";
import PaymentLogos, { SecuredBy } from "@/components/PaymentLogos";
import { useT } from "@/lib/i18n/use-t";

/*
 * /afrekenen/ (checkout v2): the basket from /winkelmandje/, paid at once.
 * Prices, delivery and the total come from the Worker (/api/afrekenen/prijs/),
 * never from this page; placing the order (/api/afrekenen/) sends the
 * customer to MultiSafepay or, for a bank transfer, to the return page with
 * the payment details. worker/shop/checkout.ts has the rules.
 */

const input =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15 aria-[invalid=true]:border-red-600";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Quote = {
  lines: { id: number; product: string; label: string; qty: number; unit: number; note: string; image: string | null }[];
  invalid: number[];
  subtotal: number;
  delivery: { ok: boolean; price: number; label: string; km: number | null; reason: string } | null;
  deliverable: boolean;
  minimum: number | null;
  short: number;
  atMinimum?: number | null;
  total: number;
  vat: number;
};

function Field({ label, error, children, className = "" }: { label: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1 block font-medium text-ink">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs font-medium text-red-700">{error}</span>}
    </label>
  );
}

function Choice({
  checked,
  onSelect,
  icon,
  title,
  disabled = false,
  children,
}: {
  checked: boolean;
  onSelect: () => void;
  icon: React.ReactNode;
  title: string;
  /** Greyed out and not selectable (e.g. delivery below the minimum order value). */
  disabled?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <label
      aria-disabled={disabled}
      className={`flex gap-3 border px-4 py-3.5 text-sm transition-colors first:rounded-t-xl last:rounded-b-xl [&+&]:-mt-px ${
        disabled
          ? "cursor-not-allowed border-line bg-ink/[0.03] opacity-60"
          : checked
            ? "relative z-10 cursor-pointer border-accent bg-accent/5"
            : "cursor-pointer border-line bg-white hover:bg-ink/[0.02]"
      }`}
    >
      <input type="radio" checked={checked && !disabled} disabled={disabled} onChange={onSelect} className="mt-0.5 h-4 w-4 flex-none accent-accent" />
      <span className="flex-1">
        <span className="flex items-center gap-2 font-medium text-ink">
          {icon}
          {title}
        </span>
        {children && <span className="mt-1 block text-ink/65">{children}</span>}
      </span>
    </label>
  );
}

export default function Checkout() {
  const { lang, t, tr, rich, to } = useT();
  const cart = useCart();
  const [f, setF] = useState({ email: "", phone: "", name: "", company: "", vat: "", street: "", postcode: "", city: "", remarks: "" });
  // A remark the customer typed in the calculator before "Bestellen".
  useEffect(() => {
    try {
      const remark = window.sessionStorage.getItem(CHECKOUT_REMARKS_KEY);
      if (remark) {
        setF((v) => (v.remarks ? v : { ...v, remarks: remark }));
        window.sessionStorage.removeItem(CHECKOUT_REMARKS_KEY);
      }
    } catch {
      // storage blocked
    }
  }, []);
  const [delivery, setDelivery] = useState(true);
  const [method, setMethod] = useState<"online" | "overschrijving">("online");
  const [business, setBusiness] = useState(false);
  const [terms, setTerms] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const set = (patch: Partial<typeof f>) => setF((old) => ({ ...old, ...patch }));

  // Can people pay here, and online? (GET /api/afrekenen/beschikbaar/). Online
  // payment shows only when MultiSafepay is live, or in test mode for a page
  // opened with ?test (the server checks the same).
  const [avail, setAvail] = useState<{ ready: boolean; online: boolean; testOnline: boolean } | null>(null);
  const [testRun, setTestRun] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setTestRun(params.has("test"));
    // The postcode from the winkelmandje's delivery box.
    const pc = (params.get("postcode") ?? "").replace(/\D/g, "").slice(0, 4);
    if (pc) setF((old) => (old.postcode ? old : { ...old, postcode: pc, city: params.get("gemeente")?.slice(0, 60) ?? old.city }));
    fetch("/api/afrekenen/beschikbaar/", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((a) => a && setAvail(a))
      .catch(() => {});
  }, []);
  const onlineAllowed = avail === null || avail.online || (avail.testOnline && testRun);
  useEffect(() => {
    if (!onlineAllowed) setMethod("overschrijving");
  }, [onlineAllowed]);

  const basket = cart.map((l) => ({ id: l.id, qty: l.qty, ...(l.note ? { note: l.note } : {}) }));
  const basketKey = JSON.stringify(basket);
  const postcode = f.postcode.trim();
  const city = f.city.trim();

  // Server prices + delivery, refreshed when the basket, delivery or postcode changes.
  const [quoteFailed, setQuoteFailed] = useState<number | null>(null);
  const [quoteAttempt, setQuoteAttempt] = useState(0);
  useEffect(() => {
    if (!cart.length) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      postPrice<Quote>({ lines: JSON.parse(basketKey), delivery, postcode, city }, ctrl.signal)
        .then((q) => {
          setQuote(q);
          setQuoteFailed(null);
        })
        .catch((e: unknown) => {
          if (e instanceof PriceError && e.status >= 0) setQuoteFailed(e.status);
        });
    }, 300);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [basketKey, delivery, postcode, city, cart.length, quoteAttempt]);
  const retryQuote = () => {
    setQuoteFailed(null);
    setQuoteAttempt((n) => n + 1);
  };

  // Can we deliver to this postcode for this basket? Asked as soon as the
  // postcode is known, whatever is chosen: below the minimum order value (or
  // too far) "Leveren" is greyed out and pickup is chosen; pickup always works.
  // With "Leveren" chosen the quote above already answers it (one request,
  // not two); with pickup chosen it is asked separately.
  const pickupCheck = useDeliveryQuote(basket, postcode, city, !delivery);
  const fromQuote: DeliveryResult | null =
    delivery && /^\d{4}$/.test(postcode) && quote?.delivery?.label.startsWith(postcode) ? quote : null;
  const availability = delivery ? fromQuote : pickupCheck.result;
  const availabilityFailed = delivery ? quoteFailed : pickupCheck.failed;
  const retryAvailability = delivery ? retryQuote : pickupCheck.retry;
  const deliveryBlocked = availability !== null && !availability.deliverable;
  // The delivery box shows the failure itself (then not again under the total).
  const boxFailed = /^\d{4}$/.test(postcode) && availabilityFailed !== null && !availability;
  // Once delivery is possible again (another postcode, more in the basket),
  // "Leveren" comes back, unless the customer chose pickup themselves.
  const autoPickup = useRef(false);
  const choose = (wantDelivery: boolean) => {
    autoPickup.current = false;
    setDelivery(wantDelivery);
  };
  useEffect(() => {
    if (deliveryBlocked && delivery) {
      autoPickup.current = true;
      setDelivery(false);
    } else if (!deliveryBlocked && availability && autoPickup.current) {
      autoPickup.current = false;
      setDelivery(true);
    }
  }, [deliveryBlocked, availability, delivery]);

  // The place the Worker found for the postcode fills an empty Gemeente, and
  // keeps following the postcode as long as the customer has not typed their own.
  const autoCity = useRef("");
  // ("" when several places share the postcode and none was typed: then the customer types it).
  const placeLabel = availability?.delivery?.label ?? "";
  const answeredHere = postcode !== "" && placeLabel.startsWith(postcode);
  const found = answeredHere ? placeLabel.slice(postcode.length).trim() : "";
  useEffect(() => {
    if (!answeredHere) return;
    const last = autoCity.current;
    autoCity.current = found;
    setF((s) => (!s.city.trim() || s.city === last ? { ...s, city: found } : s));
  }, [answeredHere, found, postcode]);

  const errors: Record<string, string> = {};
  if (!EMAIL.test(f.email.trim())) errors.email = t("Vul een geldig e-mailadres in.");
  if (delivery && !f.phone.trim()) errors.phone = t("Vul uw gsm-nummer in: zo kunnen we u bereiken voor de levering.");
  if (f.name.trim().length < 2) errors.name = t("Vul uw naam in.");
  if (delivery && !f.street.trim()) errors.street = t("Vul straat en nummer in.");
  if (delivery && !/^\d{4}$/.test(postcode)) errors.postcode = t("Een Belgische postcode van 4 cijfers.");
  if (delivery && !f.city.trim()) errors.city = t("Vul de gemeente in.");
  if (!terms) errors.terms = t("Ga akkoord met de algemene voorwaarden.");
  const shown = attempted ? errors : {};

  const invalid = new Set(quote?.invalid ?? []);
  const short = quote?.short ?? 0;
  // No price: a product that cannot be ordered online, or no delivery to this postcode.
  const unpriced = invalid.size > 0 || (delivery && quote !== null && /^\d{4}$/.test(postcode) && !quote.deliverable);
  const blocked = unpriced || short > 0;
  const total = quote?.total ?? null;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setAttempted(true);
    setError("");
    if (Object.keys(errors).length) {
      formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    if (blocked || !quote) return;
    setStatus("sending");
    try {
      const response = await fetch("/api/afrekenen/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          lines: basket,
          delivery,
          method,
          test: testRun && avail?.testOnline === true,
          ...f,
          company: business ? f.company : "",
          vat: business ? f.vat : "",
          terms,
          website: honeypot,
          elapsedMs: Math.round(performance.now()),
        }),
      });
      const result = (await response.json().catch(() => ({}))) as { redirect?: string; error?: string };
      if (response.ok && result.redirect) {
        window.location.href = result.redirect;
        return;
      }
      setError(result.error ? tr(result.error) : t("Er ging iets mis. Probeer het opnieuw of bel {0}.", PHONE.label));
      setStatus("error");
    } catch {
      setError(t("Geen verbinding. Probeer het opnieuw."));
      setStatus("error");
    }
  }

  if (!cart.length) {
    return (
      <div className="max-w-2xl rounded-card border border-line bg-white p-6 sm:p-8">
        <ShoppingCart aria-hidden className="h-8 w-8 text-accent" />
        <p className="mt-3 font-display text-xl font-semibold">{t("Uw winkelmandje is leeg")}</p>
        <p className="mt-2 text-sm leading-6 text-ink/70">{t("Kies eerst producten in de prijslijsten.")}</p>
        <Link href={to("/shop/")} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent-deep hover:underline">
          <ArrowLeft className="h-4 w-4" />{" "}{t("Naar de webshop")}</Link>
      </div>
    );
  }

  // Company or bank details not filled in yet in the backend: no checkout, the request form works.
  if (avail && !avail.ready) {
    return (
      <div className="max-w-2xl rounded-card border border-line bg-white p-6 sm:p-8">
        <p className="font-display text-xl font-semibold">{t("Online afrekenen is nog niet beschikbaar")}</p>
        <p className="mt-2 text-sm leading-6 text-ink/70">{t("Verstuur uw bestelling vanuit het winkelmandje: wij bevestigen ze per mail, met de betaalgegevens. Of bel {0}.", PHONE.label)}</p>
        <Link href={to("/winkelmandje/")} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent-deep hover:underline">
          <ArrowLeft className="h-4 w-4" />{" "}{t("Terug naar het winkelmandje")}</Link>
      </div>
    );
  }

  const summary = (
    <div className="space-y-4">
      <ul className="space-y-3">
        {cart.map((line) => {
          const priced = quote?.lines.find((l) => l.id === line.id);
          const bad = invalid.has(line.id);
          return (
            <li key={line.id} className="flex items-start gap-3 text-sm">
              <span className="relative grid h-12 w-12 flex-none place-items-center rounded-lg border border-line bg-white text-ink/40">
                {priced?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`${priced.image}${priced.image.includes("?") ? "&" : "?"}width=96`} alt="" className="h-full w-full rounded-lg object-cover" loading="lazy" />
                ) : (
                  <ShoppingCart className="h-5 w-5" aria-hidden />
                )}
                <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-ink/70 px-1 text-[11px] font-semibold text-white">{line.qty}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-ink">{tr(priced?.product ?? line.product)}</span>
                {(priced ? priced.label : line.label) && <span className="block text-ink/60">{tr(priced ? priced.label : line.label)}</span>}
                {priced?.note && (
                  <span className="block text-xs text-amber-700">
                    {tr(priced.note === "op bestelling" ? orderTerm(line.handle).note : priced.note)}
                  </span>
                )}
                {cart.filter((l) => l.handle === line.handle).at(-1)?.id === line.id && bulkNote(line.handle, cart.reduce((n, l) => n + (l.handle === line.handle ? l.qty : 0), 0), lang) && (
                  <span className="block text-xs text-amber-700">{bulkNote(line.handle, cart.reduce((n, l) => n + (l.handle === line.handle ? l.qty : 0), 0), lang)}</span>
                )}
                {bad && (
                  <span className="mt-1 flex items-center gap-2 text-xs font-medium text-red-700">{t("Niet online te bestellen (vraag een offerte)")}<button type="button" onClick={() => setCartQty(line.id, 0)} className="inline-flex items-center gap-1 underline">
                      <Trash2 className="h-3 w-3" />{" "}{t("verwijderen")}</button>
                  </span>
                )}
              </span>
              <span className="whitespace-nowrap font-medium tabular-nums">{priced ? formatPrice(priced.unit * priced.qty) : bad ? "–" : "…"}</span>
            </li>
          );
        })}
      </ul>
      <div className="rounded-xl border border-line bg-white p-3.5">
        <label className="flex items-center justify-between gap-3 text-sm">
          <span className="flex items-center gap-1.5 font-semibold text-ink">
            <Truck aria-hidden className="h-4 w-4 text-accent" />{" "}{t("Leveringskost berekenen")}</span>
          <input
            className="w-24 rounded-lg border border-line px-2.5 py-1.5 text-center text-sm tabular-nums outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15"
            inputMode="numeric"
            maxLength={4}
            placeholder={t("Postcode")}
            aria-label={t("Postcode voor de leveringskost")}
            value={f.postcode}
            onChange={(e) => set({ postcode: e.target.value.replace(/\D/g, "") })}
          />
        </label>
        <div aria-live="polite" className="mt-2 text-xs leading-5 text-ink/65">
          {!/^\d{4}$/.test(postcode) ? (
            <p>{t("Vul uw postcode in: u ziet meteen wat levering kost en of er een minimumbedrag geldt.")}</p>
          ) : boxFailed ? (
            <PriceFailure status={availabilityFailed} onRetry={retryAvailability} />
          ) : !availability?.delivery ? (
            <p>{t("Even berekenen…")}</p>
          ) : availability.delivery.ok ? (
            <>
              <p className="flex items-baseline justify-between gap-3">
                <span>{rich(t("Naar <0>{0}</0>{1}", placeLabel, availability.delivery.km !== null ? ` (± ${Math.round(availability.delivery.km)} km)` : ""), (c) => <strong className="text-ink">{c}</strong>)}
                </span>
                <strong className="whitespace-nowrap text-sm text-ink tabular-nums">
                  {availability.delivery.price === 0 ? t("Gratis") : formatPrice(availability.delivery.price)}
                </strong>
              </p>
              <p>{availability.minimum !== null ? t("Minimum voor levering hier: {0}, dat haalt u.", formatPrice(availability.minimum)) : t("Geen minimumbedrag voor levering hier.")}</p>
            </>
          ) : availability.short > 0 && availability.minimum !== null ? (
            <p className="text-amber-800">{rich(t("Levering naar <0>{0}</0> kan vanaf {1}: nog <1>{2}</1> bijbestellen.", placeLabel, formatPrice(availability.minimum), formatPrice(availability.short)), (c) => <strong>{c}</strong>, (c) => <strong>{c}</strong>)}{typeof availability.atMinimum === "number" && (
                <>{" "}{rich(t("Levering kost dan <0>{0}</0>.", availability.atMinimum === 0 ? t("niets") : formatPrice(availability.atMinimum)), (c) => <strong>{c}</strong>)}</>
              )}
            </p>
          ) : (
            <p className="text-red-700">{tr(availability.delivery.reason.replace(/\s*Afhalen in Zele kan altijd\.?/i, "") || "Naar deze postcode leveren we niet via de webshop.")}</p>
          )}
          <p className="mt-1 flex items-center gap-1 text-ink/55">
            <Store aria-hidden className="h-3.5 w-3.5" />{" "}{t("Afhalen in Zele is altijd gratis.")}</p>
        </div>
      </div>
      <DealNote lines={cart} className="mb-4" />
      <dl className="space-y-2 border-t border-line pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-ink/70">{t("Subtotaal")}</dt>
          <dd className="tabular-nums">{quote ? formatPrice(quote.subtotal) : "…"}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-ink/70">
            {!delivery ? t("Afhalen in Zele") : quote?.delivery?.km != null ? t("Levering naar {0} (± {1} km)", quote.delivery.label, Math.round(quote.delivery.km)) : t("Levering")}
          </dt>
          <dd className="text-right tabular-nums">
            {!delivery
              ? t("Gratis")
              : !/^\d{4}$/.test(postcode)
                ? <span className="text-ink/55">{t("Vul uw postcode in")}</span>
                : !quote
                  ? "…"
                  : quote.delivery?.ok
                    ? quote.delivery.price === 0
                      ? t("Gratis")
                      : formatPrice(quote.delivery.price)
                    : short > 0 && quote.minimum !== null
                      ? <span className="text-amber-800">{t("Vanaf {0}", formatPrice(quote.minimum))}</span>
                      : <span className="text-red-700">{t("Niet via de webshop")}</span>}
          </dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-line pt-3">
          <dt className="font-display text-lg font-semibold">{t("Totaal")}</dt>
          <dd className="font-display text-xl font-bold tabular-nums">{total !== null && !unpriced ? formatPrice(total) : "…"}</dd>
        </div>
        {quote && <p className="text-right text-xs text-ink/55">{t("incl. {0} btw (21%)", formatPrice(quote.vat))}</p>}
      </dl>
      {quoteFailed !== null && !(delivery && boxFailed) && <PriceFailure status={quoteFailed} onRetry={retryQuote} className="text-sm" />}
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12">
      <form ref={formRef} onSubmit={submit} noValidate className="relative order-2 space-y-8 lg:order-1">
        <section>
          <h2 className="font-display text-xl font-semibold">{t("Contact")}</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field label={t("E-mailadres *")} error={shown.email}>
              <input type="email" className={input} autoComplete="email" value={f.email} aria-invalid={Boolean(shown.email)} onChange={(e) => set({ email: e.target.value })} />
            </Field>
            <Field label={delivery ? t("Gsm-nummer *") : t("Telefoon of gsm (optioneel)")} error={shown.phone}>
              <input type="tel" className={input} autoComplete="tel" value={f.phone} aria-invalid={Boolean(shown.phone)} onChange={(e) => set({ phone: e.target.value })} />
              {delivery && !shown.phone && <span className="mt-1 block text-xs text-ink/55">{t("Nodig voor de levering: zo kunnen we u bereiken.")}</span>}
            </Field>
          </div>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold">{t("Levering")}</h2>
          <p className="mt-1 text-sm text-ink/60">{t("Vul uw postcode in: dan ziet u meteen of en voor hoeveel we leveren. Afhalen in Zele kan altijd.")}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
            <Field label={delivery ? t("Postcode *") : t("Postcode")} error={shown.postcode}>
              <input className={input} inputMode="numeric" maxLength={4} autoComplete="postal-code" value={f.postcode} aria-invalid={Boolean(shown.postcode)} onChange={(e) => set({ postcode: e.target.value })} />
            </Field>
            <Field label={delivery ? t("Gemeente *") : t("Gemeente")} error={shown.city}>
              <input className={input} autoComplete="address-level2" value={f.city} aria-invalid={Boolean(shown.city)} onChange={(e) => set({ city: e.target.value })} />
            </Field>
          </div>
          <div className="mt-4">
            <Choice
              checked={delivery}
              onSelect={() => choose(true)}
              disabled={deliveryBlocked}
              icon={<Truck className="h-4 w-4 text-accent" />}
              title={availability?.delivery?.ok ? t("Leveren · {0}", availability.delivery.price === 0 ? t("gratis") : formatPrice(availability.delivery.price)) : t("Leveren")}
            >
              {deliveryBlocked
                ? t("Niet mogelijk voor deze bestelling: zie hieronder.")
                : t("Wij voeren de leveringen zelf uit en contacteren u op voorhand wanneer we komen leveren.")}
            </Choice>
            <Choice checked={!delivery} onSelect={() => choose(false)} icon={<Store className="h-4 w-4 text-accent" />} title={t("Afhalen in Zele (gratis)")}>
              {t("{0}, {1}. We laten weten wanneer het klaarstaat.", ADDRESS.street, ADDRESS.city)}</Choice>
          </div>
          {availability && availability.short > 0 && (
            <div className="mt-3">
              <DeliveryMinimum result={availability} />
            </div>
          )}
          {availability && !availability.deliverable && availability.short === 0 && (
            <div className="mt-3">
              <DeliveryLine result={availability} />
            </div>
          )}
          <div className="mt-4 grid gap-3">
            <Field label={t("Naam *")} error={shown.name}>
              <input className={input} autoComplete="name" value={f.name} aria-invalid={Boolean(shown.name)} onChange={(e) => set({ name: e.target.value })} />
            </Field>
            {delivery && (
              <Field label={t("Straat en nummer *")} error={shown.street}>
                <input className={input} autoComplete="street-address" value={f.street} aria-invalid={Boolean(shown.street)} onChange={(e) => set({ street: e.target.value })} />
              </Field>
            )}
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm text-ink/75">
            <input type="checkbox" checked={business} onChange={(e) => setBusiness(e.target.checked)} className="h-4 w-4 accent-accent" />
            <Building2 className="h-4 w-4 text-ink/50" aria-hidden />{" "}{t("Factuur op bedrijfsnaam")}</label>
          {business && (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field label={t("Bedrijfsnaam")}>
                <input className={input} autoComplete="organization" value={f.company} onChange={(e) => set({ company: e.target.value })} />
              </Field>
              <Field label={t("Btw-nummer")}>
                <input className={input} placeholder="BE0123.456.789" value={f.vat} onChange={(e) => set({ vat: e.target.value })} />
              </Field>
            </div>
          )}
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold">{t("Betaling")}</h2>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/60">
            <Lock className="h-3.5 w-3.5" aria-hidden />{" "}{t("Alle betalingen zijn beveiligd.")}</p>
          <div className="mt-3">
            {onlineAllowed && (
              <Choice
                checked={method === "online"}
                onSelect={() => setMethod("online")}
                icon={<CreditCard className="h-4 w-4 text-accent" />}
                title={avail && !avail.online ? t("Online betalen (TEST)") : t("Online betalen")}
              >
                <PaymentLogos className="mt-1.5" />
                <span className="mt-2 block">
                  <SecuredBy />
                </span>
              </Choice>
            )}
            <Choice checked={method === "overschrijving"} onSelect={() => setMethod("overschrijving")} icon={<Landmark className="h-4 w-4 text-accent" />} title={t("Overschrijving")}>{t("U krijgt ons rekeningnummer en een gestructureerde mededeling (met QR-code). We maken de bestelling klaar zodra de betaling binnen is.")}</Choice>
          </div>
        </section>

        <section>
          <Field label={t("Opmerking (optioneel)")}>
            <textarea rows={3} className={`${input} resize-y`} placeholder={t("Bijvoorbeeld wanneer u het nodig hebt of waar we mogen leveren.")} value={f.remarks} onChange={(e) => set({ remarks: e.target.value })} />
          </Field>
        </section>

        {/* Honeypot: hidden from people, filled in by bots. */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="absolute left-[-9999px] h-px w-px opacity-0"
        />

        <div className="space-y-4 border-t border-line pt-6">
          <label className="flex items-start gap-3 text-sm leading-6 text-ink/75">
            <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} aria-invalid={Boolean(shown.terms)} className="mt-1 h-4 w-4 accent-accent" />
            <span>{rich(t("Ik ga akkoord met de <0>algemene voorwaarden</0> en de <1>privacyverklaring</1>."), (c) => <a href={to("/algemene-voorwaarden-van-beho-comm-v/")} target="_blank" className="font-medium text-accent-deep underline">{c}</a>, (c) => <a href={to("/privacyverklaring/")} target="_blank" className="font-medium text-accent-deep underline">{c}</a>)}</span>
          </label>
          {shown.terms && <p className="-mt-2 text-xs font-medium text-red-700">{shown.terms}</p>}
          {error && (
            <p role="alert" className="rounded-xl border border-red-600/30 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={status === "sending" || blocked || !quote}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-4 text-base font-semibold text-white transition-colors hover:bg-accent-deep disabled:opacity-60"
          >
            <Lock className="h-4 w-4" aria-hidden />
            {status === "sending"
              ? t("Even geduld…")
              : `${method === "online" ? t("Betalen") : t("Bestelling plaatsen")}${total !== null && !unpriced ? ` · ${formatPrice(total)}` : ""}`}
          </button>
          <Link href={to("/winkelmandje/")} className="inline-flex items-center gap-2 text-sm font-medium text-ink/65 hover:text-accent-deep">
            <ArrowLeft className="h-4 w-4" />{" "}{t("Terug naar het winkelmandje")}</Link>
        </div>
      </form>

      <aside className="order-1 lg:order-2">
        <div className="rounded-card border border-line bg-[#f7f5f1] p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 className="mb-4 font-display text-lg font-semibold">{t("Overzicht")}</h2>
          {summary}
        </div>
      </aside>
    </div>
  );
}
