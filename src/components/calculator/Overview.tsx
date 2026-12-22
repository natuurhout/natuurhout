"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Check, ChevronDown, Clock, Copy, Loader2, Mail, ShoppingCart, Truck } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import { addToCart, CHECKOUT_REMARKS_KEY } from "@/lib/cart";
import { FITTED_SAVER, contactErrors, deliveryBasket, lineDetail, orderLines, quoteText, total, type Line, type State } from "@/components/calculator/model";
import { DeliveryEstimator, DeliveryLine, DeliveryMinimum, useDeliveryQuote, withExtra } from "@/components/DeliveryCheck";
import { Chip, Field, Question, inputClass } from "@/components/calculator/ui";
import type { StepProps } from "@/components/calculator/Steps";
import { trackLead } from "@/lib/tracking";
import { useT } from "@/lib/i18n/use-t";

const QUOTE_ADDRESS = "info@natuurhout.be";

export function MaterialTable({ lines }: { lines: Line[] }) {
  const { t, tr, to } = useT();
  if (!lines.length) return <p className="text-sm text-ink/60">{t("U heeft nog niets gekozen.")}</p>;
  const groups = [...new Set(lines.map((l) => l.group))];
  const onRequest = lines.some((l) => l.unit === null);
  return (
    <div className="overflow-x-auto rounded-xl ring-1 ring-line">
      <table className="w-full text-sm">
        <thead className="bg-brand-soft text-left">
          <tr>
            <th className="px-4 py-2.5 font-semibold">{t("Product")}</th>
            <th className="hidden px-4 py-2.5 font-semibold sm:table-cell">{t("Aantal")}</th>
            <th className="px-4 py-2.5 text-right font-semibold">{t("Subtotaal")}</th>
          </tr>
        </thead>
        {groups.map((group) => (
          <tbody key={group} className="divide-y divide-brand/10 bg-white">
            <tr className="bg-ground">
              <th colSpan={3} className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-ink/55">
                {tr(group)}
              </th>
            </tr>
            {lines
              .filter((l) => l.group === group)
              .map((l, i) => (
                <tr key={`${l.label}-${i}`}>
                  <td className="px-4 py-2.5">
                    {l.url ? (
                      <a href={to(l.url)} target="_blank" rel="noopener" className="font-medium text-ink hover:text-accent hover:underline">
                        {tr(l.label)}
                      </a>
                    ) : (
                      <span className="font-medium text-ink">{tr(l.label)}</span>
                    )}
                    {l.order && (
                      <span className="ml-2 inline-block rounded-full bg-accent/10 px-2 py-0.5 align-middle text-[11px] font-semibold text-accent-deep">
                        {tr(l.order.badge)}
                      </span>
                    )}
                    {l.detail && <span className="block text-xs text-ink/55">{tr(l.detail)}</span>}
                    <span className="mt-0.5 block text-xs text-ink/70 sm:hidden">
                      {l.unit === null ? `${l.qty} ×` : `${l.qty} × ${formatPrice(l.unit)}`}
                    </span>
                  </td>
                  <td className="hidden whitespace-nowrap px-4 py-2.5 text-ink/75 sm:table-cell">
                    {l.unit === null ? `${l.qty} ×` : `${l.qty} × ${formatPrice(l.unit)}`}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right font-semibold">
                    {l.unit === null ? <span className="font-medium text-accent-deep">{t("op aanvraag")}</span> : formatPrice(l.qty * l.unit)}
                  </td>
                </tr>
              ))}
          </tbody>
        ))}
        <tfoot className="bg-brand-dark text-white">
          <tr>
            <td className="hidden px-4 py-3 font-semibold sm:table-cell" colSpan={2}>{t("Richtprijs materiaal, incl. btw{0}", onRequest ? " " + t("(+ posten op aanvraag)") + "" : "")}
            </td>
            <td className="px-4 py-3 font-semibold sm:hidden">{t("Richtprijs materiaal, incl. btw{0}", onRequest ? " " + t("(+ posten op aanvraag)") + "" : "")}
            </td>
            <td className="px-4 py-3 text-right text-lg font-semibold">{formatPrice(total(lines))}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

/** When it arrives: stock within the week, sold-out and made-to-order items as their term says. */
function DeliveryTerms({ lines }: { lines: Line[] }) {
  const { t, tr, rich } = useT();
  const notes = [...new Set(lines.flatMap((l) => (l.order ? [l.order.note] : [])))];
  return (
    <div className="mt-4 space-y-2.5 rounded-xl border border-line bg-white p-4 text-sm leading-6 text-ink/75">
      <p className="font-semibold text-ink">{t("Levertermijn")}</p>
      <p className="flex gap-2">
        <Truck aria-hidden className="mt-1 h-4 w-4 shrink-0 text-accent" />
        <span>
          {rich(t("<0>Op voorraad:</0> binnen de week geleverd (vaak sneller als het dringend is), of af te halen in Zele."), (c) => <strong className="text-ink">{c}</strong>)}</span>
      </p>
      {notes.length > 0 && (
        <div className="flex gap-2">
          <Clock aria-hidden className="mt-1 h-4 w-4 shrink-0 text-accent-deep" />
          <div>
            {rich(t("<0>Op bestelling:</0> u vraagt deze artikelen gewoon mee aan; prijs en levertermijn bevestigen we in uw offerte."), (c) => <strong className="text-ink">{c}</strong>)}<ul className="mt-1 list-disc space-y-0.5 pl-5 text-ink/65">
              {notes.map((note) => (
                <li key={note}>{tr(note)}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

/*
 * "Meteen bestellen" (Xander, Nov 2026): the list goes into the winkelmandje
 * as webshop lines and the customer goes on to /afrekenen/ (or to the
 * winkelmandje while checkout is not set up). Lists with a price on request,
 * a surcharge or something out of stock (other than what is made for the
 * customer anyway, see orderLines) are sent as an offerteaanvraag.
 */
function OrderNow({
  lines,
  place,
  onPostcode,
  remarks,
  onRemarks,
  onQuote,
}: {
  lines: Line[];
  place: { postcode: string; city: string };
  onPostcode: (postcode: string, city: string) => void;
  remarks: string;
  onRemarks: (remarks: string) => void;
  onQuote: () => void;
}) {
  const { t, tr, rich, to } = useT();
  const { cart, blocked } = orderLines(lines);
  const forDelivery = deliveryBasket(lines);
  const [ready, setReady] = useState<boolean | null>(null);
  const [going, setGoing] = useState(false);
  useEffect(() => {
    fetch("/api/afrekenen/beschikbaar/", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((a: { ready?: boolean } | null) => setReady(Boolean(a?.ready)))
      .catch(() => setReady(false));
  }, []);
  const canOrder = cart.length > 0 && blocked.length === 0;

  function order() {
    if (!canOrder) return;
    setGoing(true);
    addToCart(cart);
    // The remark goes with the order: /afrekenen/ fills it in (CHECKOUT_REMARKS_KEY).
    try {
      if (remarks.trim()) window.sessionStorage.setItem(CHECKOUT_REMARKS_KEY, remarks.trim());
    } catch {
      // storage blocked: the customer can still type it at checkout
    }
    const pc = place.postcode.trim();
    const query = /^\d{4}$/.test(pc) ? `?postcode=${pc}${place.city.trim() ? `&gemeente=${encodeURIComponent(place.city.trim())}` : ""}` : "";
    window.location.href = `${to(ready ? "/afrekenen/" : "/winkelmandje/")}${query}`;
  }

  return (
    <div className="border-t border-line pt-8">
      <h2 className="font-display text-2xl font-semibold">{t("Bestellen of offerte")}</h2>

      <label className="mt-4 block">
        <span className="text-sm font-semibold text-ink">{rich(t("Opmerkingen <0>(optioneel)</0>"), (c) => <span className="font-normal text-ink/50">{c}</span>)}
        </span>
        <textarea
          value={remarks}
          onChange={(e) => onRemarks(e.target.value)}
          rows={3}
          placeholder={t("Bv. de ondergrond, plaatsing, of iets wat u in de calculator niet vond.")}
          className={`${inputClass} mt-1.5 min-h-20 resize-y`}
        />
      </label>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col rounded-card border-2 border-accent/60 bg-white p-4 sm:p-5">
          <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
            <ShoppingCart aria-hidden className="h-5 w-5 text-accent" />{" "}{t("Meteen bestellen")}</h3>
          {canOrder ? (
            <>
              <p className="mt-1 text-sm text-ink/65">{t("Afhalen of laten leveren{0}.", ready ? t(", online of per overschrijving betalen") : "")}</p>
              <OrderTermsNote lines={lines} />
              <button
                type="button"
                onClick={order}
                disabled={going}
                className="mt-4 inline-flex items-center justify-center gap-2 self-start rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-deep disabled:opacity-70"
              >
                {going ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}{t("Bestellen · {0}", formatPrice(total(lines)))}
              </button>
            </>
          ) : blocked.length === 0 ? (
            <p className="mt-1 text-sm text-ink/65">{t("Kies eerst wat u nodig hebt in de vorige stappen.")}</p>
          ) : (
            <div className="mt-1 text-sm text-ink/65">
              <p>{t("Niet meteen te bestellen door:")}</p>
              <ul className="mt-1 list-disc pl-5">
                {blocked.map(({ line, why }, i) => (
                  <li key={`${line.label}-${i}`}>
                    {tr(line.label)}: <span className="text-ink/80">{why === "voorraad" ? t("niet op voorraad") : t("prijs op maat")}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-1">{t("Vraag een offerte aan.")}</p>
            </div>
          )}
        </div>

        <div className="flex flex-col rounded-card border border-line bg-white p-4 sm:p-5">
          <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
            <Mail aria-hidden className="h-5 w-5 text-accent" />{" "}{t("Offerte per mail")}</h3>
          <p className="mt-1 text-sm text-ink/65">{t("We mailen u een offerte met deze lijst.")}</p>
          <button
            type="button"
            onClick={onQuote}
            className="mt-4 inline-flex items-center justify-center gap-2 self-start rounded-full border border-brand/30 bg-white px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent-deep"
          >{t("Offerte aanvragen")}{" "}<ArrowRight aria-hidden className="h-4 w-4" />
          </button>
        </div>
      </div>

      <details className="group mt-4 rounded-card border border-line bg-white">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-medium text-ink/75 hover:text-accent-deep sm:px-5 [&::-webkit-details-marker]:hidden">
          <Truck aria-hidden className="h-4 w-4 text-accent" />{" "}{t("Wat kost levering? Bereken het met uw postcode")}<ChevronDown aria-hidden className="ml-auto h-4 w-4 transition-transform group-open:rotate-180" />
        </summary>
        <div className="px-4 pb-4 sm:px-5">
          <DeliveryEstimator
            compact
            lines={forDelivery.lines}
            extra={forDelivery.extra}
            initialPostcode={place.postcode}
            initialCity={place.city}
            onPostcode={onPostcode}
          />
        </div>
      </details>
    </div>
  );
}

/** What takes longer than stock (within the week): maatwerk ±2 weken, geschroefd ±3 werkdagen, postsaver ±3 dagen. */
function OrderTermsNote({ lines }: { lines: Line[] }) {
  const { t, tr } = useT();
  const notes = [...new Set(lines.flatMap((l) => (l.order ? [`${l.label.split(" — ")[0]}: ${l.order.note}`] : [])))];
  const fitted = lines.some((l) => l.variant?.handle === FITTED_SAVER.handle);
  if (!notes.length && !fitted) return null;
  return (
    <ul className="mt-2 space-y-1 text-xs leading-5 text-ink/60">
      {notes.map((note) => (
        <li key={note} className="flex gap-1.5">
          <Clock aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-deep" /> {tr(note)}
        </li>
      ))}
      {fitted && (
        <li className="flex gap-1.5">
          <Clock aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-deep" />{" "}{t("Postsavers brengen we voor u aan: klaar in ±3 dagen.")}</li>
      )}
    </ul>
  );
}

/** Live delivery price for the address in the quote form. */
function FormDelivery({ lines, postcode, city }: { lines: Line[]; postcode: string; city: string }) {
  const { t } = useT();
  const forDelivery = deliveryBasket(lines);
  const quote = useDeliveryQuote(forDelivery.lines, postcode, city);
  const result = quote.result ? withExtra(quote.result, forDelivery.extra) : null;
  const d = result?.delivery;
  if (!result || !d) {
    return (
      <p className="text-xs text-ink/60 sm:col-span-3">{t("Vul uw postcode in: u ziet meteen wat levering kost. We bellen u om de levering af te spreken.")}</p>
    );
  }
  return (
    <div className="space-y-2 sm:col-span-3">
      {result.short > 0 ? <DeliveryMinimum result={result} /> : <DeliveryLine result={result} />}
      {d.ok && result.short === 0 && (
        <p className="text-xs text-ink/60">{t("We bevestigen de leveringskost in de offerte en bellen u om de levering af te spreken.")}</p>
      )}
    </div>
  );
}

export function OverviewStep({ state, update, lines }: StepProps & { lines: Line[] }) {
  const { lang, t, tr, rich, to } = useT();
  const [attempted, setAttempted] = useState(false);
  // sent = delivered to our inbox; mailto = handed to the customer's mail program
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "mailto" | "error">("idle");
  const [honeypot, setHoneypot] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [copied, setCopied] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);
  // The quote form opens on "Offerte aanvragen", or at once when the list cannot be ordered online.
  const orderable = (() => {
    const { cart, blocked } = orderLines(lines);
    return cart.length > 0 && blocked.length === 0;
  })();
  const [quoteChosen, setQuoteChosen] = useState(false);
  const quoteOpen = quoteChosen || !orderable;
  function openQuote() {
    setQuoteChosen(true);
    window.setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }
  const [agreed, setAgreed] = useState(false);
  const c = state.contact;
  const errors: Record<string, string> = {
    ...Object.fromEntries(Object.entries(contactErrors(state)).map(([field, message]) => [field, tr(message)])),
    ...(agreed ? {} : { agree: t("Vink dit aan om uw aanvraag te versturen.") }),
  };
  const shown: Record<string, string | undefined> = attempted ? errors : {};
  const set = (patch: Partial<State["contact"]>) => update((s) => ({ ...s, contact: { ...s.contact, ...patch } }));
  // The estimator's postcode fills the address form while that is still empty (or the same postcode).
  const fromEstimator = useCallback(
    (postcode: string, city: string) =>
      update((s) => {
        const own = s.contact.postcode.trim();
        if (own && own !== postcode) return s;
        const nextCity = city || s.contact.city;
        if (own === postcode && s.contact.city === nextCity) return s;
        return { ...s, contact: { ...s.contact, postcode, city: nextCity } };
      }),
    [update],
  );
  const text = quoteText(state, lines);
  const subject = `Offerteaanvraag afsluiting – ${c.name.trim() || c.email.trim() || "natuurhout.be"}`;

  function openMailProgram() {
    window.location.href = `mailto:${QUOTE_ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    setStatus("mailto");
  }

  async function submit() {
    setAttempted(true);
    if (Object.keys(errors).length) {
      formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch("/api/offerte/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          name: c.name,
          email: c.email,
          phone: c.phone,
          delivery: c.delivery,
          street: c.street,
          postcode: c.postcode,
          city: c.city,
          remarks: c.remarks,
          // The variant id lets the server price the delivery as the page showed it (deliveryBasket).
          lines: lines.map((l) => ({ id: l.variant && l.unit !== null ? l.variant.id : undefined, group: l.group, label: l.label, detail: lineDetail(l), qty: l.qty, unit: l.unit })),
          total: total(lines),
          text,
          website: honeypot,
          // Time since the page opened, not since this step appeared: browser
          // autofill lets a real customer finish this last step in seconds.
          elapsedMs: Math.round(performance.now()),
        }),
      });
      if (response.ok) {
        const result = (await response.json().catch(() => ({}))) as { confirmed?: boolean };
        setConfirmed(Boolean(result.confirmed));
        setStatus("sent");
        trackLead("calculator");
      }
      // Sending not set up on this deployment yet: hand over to the mail program.
      else if (response.status === 503) openMailProgram();
      else setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(`Aan: ${QUOTE_ADDRESS}\nOnderwerp: ${subject}\n\n${text}`);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-9">
      <div>
        <p className="font-semibold text-ink">{t("Uw materiaallijst")}</p>
        <div className="mt-3">
          <MaterialTable lines={lines} />
        </div>
        <p className="mt-3 text-xs leading-5 text-ink/60">{t("Indicatieve richtprijs op basis van de actuele webshopprijzen — geen offerte. Voorraad, maatwerk en levering bevestigen we in uw offerte.")}</p>
        <DeliveryTerms lines={lines} />
      </div>

      <OrderNow
        lines={lines}
        place={{ postcode: c.postcode, city: c.city }}
        onPostcode={fromEstimator}
        remarks={c.remarks}
        onRemarks={(remarks) => set({ remarks })}
        onQuote={openQuote}
      />

      {quoteOpen && (
      <div ref={formRef} id="offerte" className="relative scroll-mt-28 space-y-7 border-t border-line pt-8">
        <div>
          <h2 className="font-display text-2xl font-semibold">{t("Uw offerteaanvraag")}</h2>
          <p className="mt-1 text-sm text-ink/65">{t("Uw e-mailadres volstaat; voor levering ook naam, telefoon en adres.")}</p>
        </div>

        <Question title={t("Levering")} hint={t("We leveren zelf in heel België (Nederland op aanvraag: neem contact op); wat op voorraad is binnen de week.")}>
          <div className="flex flex-wrap gap-2">
            <Chip active={!c.delivery} onClick={() => set({ delivery: false })}>{t("Ik haal af in Zele")}</Chip>
            <Chip active={c.delivery} onClick={() => set({ delivery: true })}>{t("Graag leveren")}</Chip>
          </div>
          {c.delivery && (
            <div className="mt-4 grid gap-4 sm:grid-cols-[2fr_1fr_1.5fr]">
              <Field label={t("Straat en nummer")} required error={shown.street}>
                {(p) => <input {...p} className={inputClass} autoComplete="street-address" value={c.street} onChange={(e) => set({ street: e.target.value })} />}
              </Field>
              <Field label={t("Postcode")} required error={shown.postcode}>
                {(p) => <input {...p} className={inputClass} inputMode="numeric" autoComplete="postal-code" value={c.postcode} onChange={(e) => set({ postcode: e.target.value })} />}
              </Field>
              <Field label={t("Gemeente")} required error={shown.city}>
                {(p) => <input {...p} className={inputClass} autoComplete="address-level2" value={c.city} onChange={(e) => set({ city: e.target.value })} />}
              </Field>
              <FormDelivery lines={lines} postcode={c.postcode} city={c.city} />
            </div>
          )}
        </Question>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("Naam")} required={c.delivery} error={shown.name}>
            {(p) => <input {...p} className={inputClass} autoComplete="name" value={c.name} onChange={(e) => set({ name: e.target.value })} />}
          </Field>
          <Field label={t("E-mailadres")} required error={shown.email} hint={t("Hierop sturen we uw offerte.")}>
            {(p) => <input {...p} type="email" className={inputClass} autoComplete="email" value={c.email} onChange={(e) => set({ email: e.target.value })} />}
          </Field>
          <Field
            label={t("Telefoon of gsm")}
            required={c.delivery}
            error={shown.phone}
            hint={c.delivery ? t("Nodig om de levering met u af te spreken.") : t("Handig als we iets willen nagaan.")}
          >
            {(p) => <input {...p} type="tel" className={inputClass} autoComplete="tel" value={c.phone} onChange={(e) => set({ phone: e.target.value })} />}
          </Field>
        </div>

        <div>
          <label className="flex items-start gap-3 text-sm leading-6 text-ink/70">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              aria-invalid={Boolean(shown.agree)}
              className="mt-1 h-4 w-4 accent-accent"
            />
            <span>{rich(t("Ik ga ermee akkoord dat Natuurhout mijn gegevens gebruikt om deze aanvraag te beantwoorden (zie onze <0>privacyverklaring</0>)."), (c) => <a href={to("/privacyverklaring/")} target="_blank" className="underline underline-offset-2 hover:text-accent-deep">{c}</a>)}</span>
          </label>
          {shown.agree && <p className="mt-1 text-xs font-medium text-red-700">{shown.agree}</p>}
        </div>

        {attempted && Object.keys(errors).length > 0 && (
          <p className="text-sm font-medium text-red-700">{t("Vul de aangeduide velden aan.")}</p>
        )}

        {/* Honeypot: invisible to people, irresistible to form bots. */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
          </label>
        </div>

        {status === "sent" ? (
          <div role="status" className="rounded-xl border border-emerald-600/30 bg-emerald-50 p-5 text-sm text-ink/80">
            <p className="flex items-center gap-2 font-semibold text-ink">
              <Check className="h-4 w-4 text-emerald-700" />{" "}{t("Uw aanvraag is verstuurd.")}</p>
            <p className="mt-1">{rich(t("Bedankt{0}. We bekijken uw aanvraag en antwoorden zo snel mogelijk op <0>{1}</0>.", c.name.trim() ? `, ${c.name.trim().split(" ")[0]}` : "", c.email.trim()), (c) => <strong>{c}</strong>)}</p>
            {confirmed && (
              <p className="mt-1">{t("U ontvangt zo dadelijk een bevestiging met een overzicht van uw aanvraag in uw mailbox.")}</p>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={submit}
              disabled={status === "sending"}
              className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-accent-deep disabled:opacity-70"
            >
              {status === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
              {status === "sending" ? t("Bezig met versturen…") : t("Offerte aanvragen")}
            </button>
            <p className="text-xs text-ink/55">{t("We antwoorden op het e-mailadres dat u hierboven invulde.")}</p>
          </div>
        )}

        {status === "error" && (
          <div role="alert" className="rounded-xl border border-red-700/30 bg-red-50 p-4 text-sm text-ink/80">
            <p className="font-semibold text-red-800">{t("Het versturen is niet gelukt.")}</p>
            <p className="mt-1">{t("Probeer het opnieuw, of verstuur uw aanvraag via uw eigen e-mailprogramma.")}</p>
            <button
              type="button"
              onClick={openMailProgram}
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-brand/25 bg-white px-4 py-2 text-sm font-semibold text-ink hover:border-accent hover:text-accent"
            >
              <Mail className="h-4 w-4" />{" "}{t("Open in mijn e-mailprogramma")}</button>
          </div>
        )}

        {status === "mailto" && (
          <div className="rounded-xl border border-accent/30 bg-accent/5 p-4 text-sm text-ink/80">
            <p className="font-semibold text-ink">{t("Uw e-mailprogramma werd geopend — verstuur het bericht daar om uw aanvraag af te ronden.")}</p>
            <p className="mt-1">{rich(t("Opende er niets? Kopieer dan uw aanvraag en mail ze naar <0>{0}</0>.", QUOTE_ADDRESS), (c) => <a href={`mailto:${QUOTE_ADDRESS}`} className="font-medium text-accent underline">{c}</a>)}</p>
            <button
              type="button"
              onClick={copy}
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-brand/25 bg-white px-4 py-2 text-sm font-semibold text-ink hover:border-accent hover:text-accent"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? t("Gekopieerd") : t("Kopieer mijn aanvraag")}
            </button>
          </div>
        )}
      </div>
      )}
    </div>
  );
}
