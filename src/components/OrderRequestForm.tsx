"use client";

import { Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DeliveryLine, DeliveryMinimum, useDeliveryQuote } from "@/components/DeliveryCheck";
import { formatPrice } from "@/lib/catalog";
import { trackLead } from "@/lib/tracking";
import { useT } from "@/lib/i18n/use-t";

/*
 * An order from a price list. The site has no online checkout (it replaced
 * natuurhout.shop): the customer sends the chosen lines with their details;
 * the order lands in Natuurhout's inbox through /api/offerte (Reply-To is the
 * customer) and the customer gets a confirmation with the overview.
 * Natuurhout confirms by mail with payment details and the pick-up or
 * delivery arrangement, and for products not in stock ("op bestelling") the
 * delivery term. Delivery follows the checkout's settings: as soon as the
 * postcode is known, "Leveren" is greyed out below the minimum order value
 * for that distance (DeliveryMinimum shows what is missing) or past the
 * maximum distance; pickup in Zele always works.
 */

/** id: the variant id, so the server prices the order itself (worker/shop/). */
export type RequestLine = { id?: number; group: string; label: string; detail: string; qty: number; unit: number };

const ADDRESS = "info@natuurhout.be";
const input =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/15 aria-[invalid=true]:border-red-600";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-ink">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs font-medium text-red-700">{error}</span>}
    </label>
  );
}

export default function OrderRequestForm({
  lines,
  onOrder,
  onSent,
  place,
}: {
  lines: RequestLine[];
  /** Some lines are not in stock. */
  onOrder: boolean;
  /** After the order arrived (the winkelmandje empties itself). */
  onSent?: () => void;
  /** Postcode the customer already gave (the winkelmandje's delivery cost box): fills an empty postcode. */
  place?: { postcode: string; city: string } | null;
}) {
  const { lang, t, rich, to } = useT();
  const [f, setF] = useState({ name: "", email: "", phone: "", delivery: false, street: "", postcode: "", city: "", remarks: "" });
  const [agreed, setAgreed] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error" | "mailto">("idle");
  const [confirmed, setConfirmed] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const set = (patch: Partial<typeof f>) => setF((s) => ({ ...s, ...patch }));
  // Follow the delivery cost box while the customer has not typed another postcode here.
  const fromBox = useRef<{ postcode: string; city: string } | null>(null);
  useEffect(() => {
    if (!place) return;
    // Read the previous place now: the updater below runs later, after the ref moved on.
    const last = fromBox.current;
    fromBox.current = place;
    setF((s) => {
      const untouched = !s.postcode.trim() || (last !== null && s.postcode === last.postcode && s.city === last.city);
      return untouched ? { ...s, postcode: place.postcode, city: place.city } : s;
    });
  }, [place]);

  // Only priced variants count towards the delivery minimum: the Worker skips ids it has no price for
  // (website-only variants such as the inbussleutel or a rental have negative ids and do count).
  const priced = lines.flatMap((l) => (typeof l.id === "number" && l.id !== 0 ? [{ id: l.id, qty: l.qty }] : []));
  const { result: deliveryCheck } = useDeliveryQuote(priced, f.postcode, f.city);
  const deliveryBlocked = deliveryCheck !== null && !deliveryCheck.deliverable;
  const belowMinimum = f.delivery && deliveryBlocked;
  useEffect(() => {
    if (deliveryBlocked) setF((s) => (s.delivery ? { ...s, delivery: false } : s));
  }, [deliveryBlocked]);

  const errors: Record<string, string> = {};
  if (!f.name.trim()) errors.name = t("Vul uw naam in.");
  if (!EMAIL.test(f.email.trim())) errors.email = t("Vul een geldig e-mailadres in.");
  if (f.delivery) {
    if (!f.phone.trim()) errors.phone = t("Vul uw telefoonnummer in, dan spreken we de levering met u af.");
    if (!f.street.trim()) errors.street = t("Vul het leveringsadres in.");
    if (!f.postcode.trim()) errors.postcode = t("Vul de postcode in voor de levering.");
    if (!f.city.trim()) errors.city = t("Vul de gemeente in.");
  }
  if (!agreed) errors.agree = t("Vink dit aan om uw aanvraag te versturen.");
  const shown: Record<string, string | undefined> = attempted ? errors : {};

  const total = lines.reduce((sum, l) => sum + l.qty * l.unit, 0);
  const groups = [...new Set(lines.map((l) => l.group))];

  function text(page: string) {
    return [
      onOrder ? "Aanvraag op bestelling" : "Bestelling",
      `Pagina: ${page}`,
      "",
      ...groups.flatMap((g) => [
        g,
        ...lines
          .filter((l) => l.group === g)
          .map((l) => `- ${l.qty} × ${l.label} (${l.detail}) à ${formatPrice(l.unit)} = ${formatPrice(l.qty * l.unit)}`),
        "",
      ]),
      `Totaal incl. btw: ${formatPrice(total)}`,
      "",
      `Naam: ${f.name.trim()}`,
      `E-mail: ${f.email.trim()}`,
      ...(f.phone.trim() ? [`Telefoon: ${f.phone.trim()}`] : []),
      f.delivery
        ? `Levering: ja, naar ${[f.street.trim(), `${f.postcode.trim()} ${f.city.trim()}`.trim()].filter(Boolean).join(", ")}`
        : "Levering: nee, wordt afgehaald in Zele",
      f.remarks.trim() ? `\nOpmerking:\n${f.remarks.trim()}` : "",
    ]
      .filter((line, i, all) => line !== "" || all[i - 1] !== "")
      .join("\n");
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setAttempted(true);
    if (Object.keys(errors).length) {
      formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    if (belowMinimum) return;
    const page = window.location.pathname;
    setStatus("sending");
    try {
      const response = await fetch("/api/offerte/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "bestelling",
          lang,
          inStock: !onOrder,
          page,
          ...f,
          lines,
          total,
          text: text(page),
          website: honeypot,
          elapsedMs: Math.round(performance.now()),
        }),
      });
      if (response.ok) {
        const result = (await response.json().catch(() => ({}))) as { confirmed?: boolean };
        setConfirmed(Boolean(result.confirmed));
        setStatus("sent");
        trackLead("bestelling");
        onSent?.();
      } else if (response.status === 503) {
        // Sending not set up on this deployment: hand over to the mail program.
        const subject = `${onOrder ? "Aanvraag op bestelling" : "Bestelling"} – ${f.name.trim()}`;
        window.location.href = `mailto:${ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text(page))}`;
        setStatus("mailto");
      } else setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="rounded-card border border-emerald-600/30 bg-emerald-50 p-5 text-sm leading-6 text-ink">
        <p className="font-display text-lg font-semibold">{onOrder ? t("Bedankt, uw aanvraag is verstuurd!") : t("Bedankt, uw bestelling is verstuurd!")}</p>
        <p className="mt-1 text-ink/75">
          {confirmed ? t("U ontvangt zo dadelijk een bevestiging met het overzicht per mail.") + " " : ""}
          {onOrder
            ? t("We bekijken uw aanvraag zo snel mogelijk en laten u de levertermijn per mail weten.")
            : t("We bevestigen uw bestelling zo snel mogelijk per mail, met de afspraak voor levering of afhalen en hoe u betaalt.")}
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="relative space-y-4 rounded-card border border-line bg-white p-4 sm:p-5">
      <div>
        <h3 className="font-display text-lg font-semibold">{onOrder ? t("Aanvragen op bestelling") : t("Bestelling plaatsen")}</h3>
        <p className="mt-1 text-sm text-ink/65">
          {onOrder
            ? t("We bekijken uw aanvraag en mailen u de levertermijn en hoe het verder gaat.")
            : t("Geen online betaling: wij bevestigen uw bestelling per mail, met de afspraak voor levering of afhalen en hoe u betaalt. Wat op voorraad is, leveren we binnen de week.")}
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("Naam *")} error={shown.name}>
          <input className={input} autoComplete="name" value={f.name} aria-invalid={Boolean(shown.name)} onChange={(e) => set({ name: e.target.value })} />
        </Field>
        <Field label={t("E-mailadres *")} error={shown.email}>
          <input type="email" className={input} autoComplete="email" value={f.email} aria-invalid={Boolean(shown.email)} onChange={(e) => set({ email: e.target.value })} />
        </Field>
        <Field label={f.delivery ? t("Telefoon of gsm *") : t("Telefoon of gsm")} error={shown.phone}>
          <input type="tel" className={input} autoComplete="tel" value={f.phone} aria-invalid={Boolean(shown.phone)} onChange={(e) => set({ phone: e.target.value })} />
        </Field>
        <div className="text-sm">
          <span className="mb-1 block font-medium text-ink">{t("Levering")}</span>
          <div className="flex gap-2">
            {[
              { value: false, label: t("Ik haal af in Zele") },
              { value: true, label: t("Leveren") },
            ].map((o) => (
              <button
                key={o.label}
                type="button"
                aria-pressed={f.delivery === o.value}
                disabled={o.value && deliveryBlocked}
                onClick={() => set({ delivery: o.value })}
                className={`flex-1 rounded-full border px-3 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:border-line disabled:bg-ink/[0.04] disabled:text-ink/40 ${
                  f.delivery === o.value ? "border-accent bg-accent text-white" : "border-brand/25 bg-white hover:border-accent"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      {/* Postcode first: it tells whether delivery is possible, also before "Leveren" is picked. */}
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
        <Field label={f.delivery ? t("Postcode *") : t("Postcode")} error={shown.postcode}>
          <input className={input} inputMode="numeric" maxLength={4} autoComplete="postal-code" value={f.postcode} aria-invalid={Boolean(shown.postcode)} onChange={(e) => set({ postcode: e.target.value })} />
        </Field>
        <Field label={f.delivery ? t("Gemeente *") : t("Gemeente")} error={shown.city}>
          <input className={input} autoComplete="address-level2" value={f.city} aria-invalid={Boolean(shown.city)} onChange={(e) => set({ city: e.target.value })} />
        </Field>
      </div>
      {deliveryCheck && deliveryCheck.short > 0 && <DeliveryMinimum result={deliveryCheck} />}
      {deliveryCheck && !deliveryCheck.deliverable && deliveryCheck.short === 0 && <DeliveryLine result={deliveryCheck} />}
      {f.delivery && (
        <div className="grid gap-3">
          <Field label={t("Straat en nummer *")} error={shown.street}>
            <input className={input} autoComplete="street-address" value={f.street} aria-invalid={Boolean(shown.street)} onChange={(e) => set({ street: e.target.value })} />
          </Field>
          <p className="text-xs text-ink/55">{t("De leveringskosten hangen af van de locatie; we laten ze u weten.")}</p>
        </div>
      )}
      <Field label={t("Opmerking")}>
        <textarea
          rows={3}
          className={`${input} resize-y`}
          placeholder={t("Bijvoorbeeld een andere maat, enkele of dubbele poort, of wanneer u het nodig hebt.")}
          value={f.remarks}
          onChange={(e) => set({ remarks: e.target.value })}
        />
      </Field>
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
      {status === "error" && (
        <p className="text-sm font-medium text-red-700">{t("Versturen lukte niet. Probeer het opnieuw, bel 052 55 88 58 of 0473 74 09 26, of mail naar {0}.", ADDRESS)}</p>
      )}
      {status === "mailto" && (
        <p className="text-sm text-ink/70">{t("Uw mailprogramma is geopend met de aanvraag — verstuur die mail naar {0}.", ADDRESS)}</p>
      )}
      <button
        type="submit"
        disabled={status === "sending" || belowMinimum}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-accent-deep disabled:opacity-60 sm:w-auto"
      >
        <Send className="h-4 w-4" />
        {status === "sending" ? t("Bezig met versturen…") : onOrder ? t("Aanvraag versturen ({0})", formatPrice(total)) : t("Bestelling versturen ({0})", formatPrice(total))}
      </button>
    </form>
  );
}
