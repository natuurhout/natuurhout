"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Clock, CreditCard, Lock, Minus, Plus, ShoppingCart, Store, Trash2, Truck } from "lucide-react";
import { DeliveryEstimator } from "@/components/DeliveryCheck";
import OrderRequestForm, { type RequestLine } from "@/components/OrderRequestForm";
import PaymentLogos, { SecuredBy } from "@/components/PaymentLogos";
import { cartCount, cartTotal, clearCart, setCartQty, useCart, type CartLine } from "@/lib/cart";
import { volumeProgress, withVolumePrices } from "@/lib/volume-pricing";
import DealNote from "@/components/DealNote";
import { withDealPrices } from "@/lib/deals";
import { localHref, productHref, type Lang } from "@/lib/i18n";
import { formatPrice } from "@/lib/catalog";
import { bulkNote, orderTerm } from "@/lib/made-to-order";
import { backorderNote } from "@/lib/order-limits";
import { useStock } from "@/lib/stock";
import { useT } from "@/lib/i18n/use-t";

/*
 * /winkelmandje/: everything chosen on the price lists, with quantities to
 * change, a "Leveringskost berekenen" box (price and minimum for a postcode,
 * DeliveryEstimator) and one order form that sends it all (OrderRequestForm),
 * which starts from that postcode. Once the order arrived, the basket empties.
 *
 * Paying (Xander, Nov 2026): when checkout is ready (GET /api/afrekenen/beschikbaar/:
 * company and bank details complete), the right column offers "Afrekenen"
 * (/afrekenen/: pickup or delivery, online payment or bank transfer) and the
 * order form stays one click away for whoever wants a confirmation first.
 * Request-only items (maatwerk) always go through the order form.
 *
 * Stock (Xander, Nov 2026): the counted stock comes live from the Worker
 * (GET /api/afrekenen/voorraad/). A line can ask more: it says how many are in
 * stock and that the rest is in nabestelling, with the next freight. Lines with
 * 0 counted stay as "op bestelling".
 */

// Products without a /shop/ page of their own (src/lib/order-only-products.ts): where their price list lives.
const PAGE: Record<string, string> = {
  "maatwerk-poort": "/project/maatwerk-poorten/",
  "eiken-palen-met-postsaver": "/shop/eiken-palen/",
  "postsaver-aanbrengen": "/project/postsaver-voor-palen/",
};
const pageOf = (lang: Lang, line: CartLine) => (PAGE[line.handle] ? localHref(lang, PAGE[line.handle]) : productHref(lang, line.handle));

type Availability = { ready: boolean; online: boolean; testOnline: boolean };

function CheckoutCard({ total, online, href, onRequest }: { total: number; online: boolean; href: string; onRequest: () => void }) {
  const { t, rich } = useT();
  return (
    <div className="rounded-card border border-line bg-white p-5 sm:p-6">
      <h2 className="font-display text-xl font-semibold text-ink">{t("Afrekenen")}</h2>
      <p className="mt-1.5 text-sm leading-6 text-ink/70">
        {online
          ? t("Betaal meteen online of via overschrijving.")
          : t("Betaal via overschrijving: u krijgt meteen het rekeningnummer en een QR-code om te scannen met uw bank-app.")}
      </p>
      {online && <PaymentLogos className="mt-3" />}
      <ul className="mt-4 space-y-2.5 text-sm leading-6 text-ink/75">
        <li className="flex gap-2.5">
          <Store aria-hidden className="mt-1 h-4 w-4 shrink-0 text-accent" />
          <span>
            {rich(t("<0>Afhalen in Zele:</0> gratis. We laten weten wanneer uw bestelling klaarstaat."), (c) => <strong className="text-ink">{c}</strong>)}</span>
        </li>
        <li className="flex gap-2.5">
          <Truck aria-hidden className="mt-1 h-4 w-4 shrink-0 text-accent" />
          <span>
            {rich(t("<0>Laten leveren:</0> wij voeren de leveringen zelf uit en contacteren u op voorhand wanneer we komen leveren."), (c) => <strong className="text-ink">{c}</strong>)}</span>
        </li>
        {online && (
          <li className="flex gap-2.5">
            <Lock aria-hidden className="mt-1 h-4 w-4 shrink-0 text-accent" />
            <SecuredBy />
          </li>
        )}
      </ul>
      <div className="mt-5 flex items-baseline justify-between border-t border-line pt-4">
        <span className="text-sm text-ink/70">{t("Producten incl. btw")}</span>
        <span className="text-xl font-semibold tabular-nums">{formatPrice(total)}</span>
      </div>
      <p className="mt-1 text-xs text-ink/55">{t("De leveringskost ziet u bij het afrekenen, zodra uw postcode bekend is.")}</p>
      <Link
        href={href}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-4 text-base font-semibold text-white transition-colors hover:bg-accent-deep"
      >
        <CreditCard aria-hidden className="h-5 w-5" />{" "}{t("Afrekenen")}{" "}<ArrowRight aria-hidden className="h-4 w-4" />
      </Link>
      <button type="button" onClick={onRequest} className="mt-3 w-full text-center text-sm font-medium text-ink/60 underline underline-offset-2 hover:text-accent-deep">{t("Liever eerst een bevestiging per mail? Bestelling versturen zonder te betalen")}</button>
    </div>
  );
}

function Qty({ line }: { line: CartLine }) {
  const { t, tr } = useT();
  const button = "grid h-9 w-9 place-items-center text-ink/60 transition-colors hover:text-accent-deep";
  return (
    <span className="inline-flex items-center rounded-full border border-brand/25 bg-white">
      <button type="button" className={button} onClick={() => setCartQty(line.id, line.qty - 1)} aria-label={t("Minder {0}", tr(line.label))}>
        <Minus className="h-4 w-4" />
      </button>
      <span className="min-w-8 text-center text-sm font-semibold tabular-nums">{line.qty}</span>
      <button type="button" className={button} onClick={() => setCartQty(line.id, line.qty + 1)} aria-label={t("Meer {0}", tr(line.label))}>
        <Plus className="h-4 w-4" />
      </button>
    </span>
  );
}

export default function CartView() {
  const { lang, t, tr, rich, to } = useT();
  const cart = useCart();
  // Staffelprijzen (src/lib/volume-pricing.ts): e.g. lariks € 4,55/m from 100 m in total.
  // Then a running deal (src/lib/deals.ts), e.g. Black Friday hazelaar.
  const lines = withDealPrices(withVolumePrices(cart, (l) => l.label));
  const lariks = volumeProgress("lariks-planken-delen", cart.map((l) => ({ handle: l.handle, title: l.label, qty: l.qty })));
  const [sent, setSent] = useState<{ onOrder: boolean } | null>(null);
  const [place, setPlace] = useState<{ postcode: string; city: string } | null>(null);
  const onPostcode = useCallback((postcode: string, city: string) => setPlace({ postcode, city }), []);
  // Every line with a variant id (website-only ones are negative); the Worker skips unpriced ones.
  const priced = cart.map((l) => ({ id: l.id, qty: l.qty }));
  const [checkout, setCheckout] = useState<Availability | null>(null);
  const [asRequest, setAsRequest] = useState(false);
  const stock = useStock(cart.map((l) => l.id));
  useEffect(() => {
    fetch("/api/afrekenen/beschikbaar/", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((a: Availability | null) => a && setCheckout(a))
      .catch(() => {});
  }, []);
  const canPay = Boolean(checkout?.ready);
  const checkoutHref = `${to("/afrekenen/")}${place?.postcode ? `?postcode=${place.postcode}${place.city ? `&gemeente=${encodeURIComponent(place.city)}` : ""}` : ""}`;
  const onOrder = cart.filter((l) => !l.available);
  const notes = [...new Set(onOrder.map((l) => orderTerm(l.handle).note))];
  const later = (line: CartLine) => {
    const own = orderTerm(line.handle).later;
    return own && tr(own);
  };
  // A large order of gates made to order: said once, under the product's last line.
  const handleQty = new Map<string, number>();
  for (const l of cart) handleQty.set(l.handle, (handleQty.get(l.handle) ?? 0) + l.qty);
  const lastOfHandle = new Map(lines.map((l) => [l.handle, l.id]));
  const requestLines: RequestLine[] = lines.map((l) => ({
    id: l.id,
    group: l.product,
    label: l.note ? `${l.label} (${l.note})` : l.label,
    detail: l.available ? "Op voorraad" : orderTerm(l.handle).badge,
    qty: l.qty,
    unit: l.unit,
  }));

  if (!cart.length && !sent) {
    return (
      <div className="max-w-2xl rounded-card border border-line bg-white p-6 sm:p-8">
        <ShoppingCart aria-hidden className="h-8 w-8 text-accent" />
        <p className="mt-3 font-display text-xl font-semibold">{t("Uw winkelmandje is leeg")}</p>
        <p className="mt-2 text-sm leading-6 text-ink/70">{rich(t("Kies op een productpagina in de prijslijst hoeveel u wilt en klik op <0>In winkelmandje</0>. Zo verzamelt u producten van verschillende pagina's en verstuurt u ze hier in één keer."), (c) => <strong>{c}</strong>)}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href={to("/shop/")} className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white hover:bg-accent-deep">{t("Naar de shop")}</Link>
          <Link href={to("/calculator/")} className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-white px-6 py-3 text-sm font-semibold hover:border-accent hover:text-accent-deep">{t("Afsluiting berekenen")}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
      {cart.length > 0 && (
        <section aria-label={t("Gekozen producten")}>
          <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-white">
            {lines.map((line) => (
              <li key={line.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5 sm:px-5">
                <div className="min-w-0 flex-1 basis-56">
                  <Link href={pageOf(lang, line)} className="font-semibold text-ink hover:text-accent-deep">
                    {tr(line.product)}
                  </Link>
                  <p className="text-sm text-ink/65">{tr(line.label)}</p>
                  {line.note && <p className="text-xs leading-5 text-ink/60">{tr(line.note)}</p>}
                  <p className="text-xs text-ink/55">
                    {(line.was ?? line.dealWas) !== undefined && <span className="mr-1 line-through">{formatPrice((line.was ?? line.dealWas)!)}</span>}
                    {t("{0} per stuk{1}", formatPrice(line.unit), line.was !== undefined ? tr(" (staffelprijs)") : "")}
                    {line.deal !== undefined && (
                      <span className="ml-2 rounded-full bg-ink px-2 py-0.5 font-semibold text-white">Black Friday −{line.deal}%</span>
                    )}
                    {!line.available && (
                      <span className="ml-2 rounded-full bg-accent/10 px-2 py-0.5 font-semibold text-accent-deep">
                        {tr(orderTerm(line.handle).badge)}
                      </span>
                    )}
                  </p>
                  {backorderNote(stock[line.id], line.qty, later(line), lang) && (
                    <p className="mt-1 text-xs leading-5 font-medium text-accent-deep">{backorderNote(stock[line.id], line.qty, later(line), lang)}</p>
                  )}
                  {lastOfHandle.get(line.handle) === line.id && bulkNote(line.handle, handleQty.get(line.handle) ?? 0, lang) && (
                    <p className="mt-1 text-xs leading-5 font-medium text-accent-deep">{bulkNote(line.handle, handleQty.get(line.handle) ?? 0, lang)}</p>
                  )}
                </div>
                <Qty line={line} />
                <span className="w-24 text-right font-semibold tabular-nums">{formatPrice(line.unit * line.qty)}</span>
                <button
                  type="button"
                  onClick={() => setCartQty(line.id, 0)}
                  className="grid h-9 w-9 place-items-center rounded-full text-ink/45 transition-colors hover:bg-red-50 hover:text-red-700"
                  aria-label={t("{0} {1} verwijderen", tr(line.product), tr(line.label))}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between gap-4 rounded-card bg-brand-dark px-4 py-3.5 text-white sm:px-5">
            <span className="text-sm">{t("Totaal incl. btw ({0} {1})", cartCount(cart), cartCount(cart) === 1 ? t("stuk") : t("stuks"))}</span>
            <span className="text-xl font-semibold tabular-nums">{formatPrice(cartTotal(lines))}</span>
          </div>
          <DealNote lines={cart} />
          {lariks && lariks.metres > 0 && (
            <p className="mt-2 rounded-xl bg-brand-soft/60 px-4 py-2.5 text-sm text-ink/75">
              {lariks.reached
                ? t("Staffelprijs lariks: € 4,55 per meter (u bestelt {0} m).", lariks.metres)
                : t("Lariks schaaldelen: nog {0} m tot de staffelprijs van € 4,55 per meter (vanaf 100 m, lengtes gemengd).", lariks.missing)}
            </p>
          )}
          <DeliveryEstimator lines={priced} onPostcode={onPostcode} />
          {notes.length > 0 && (
            <div className="mt-4 flex gap-2 rounded-xl border border-accent/25 bg-accent/5 px-3.5 py-3 text-sm leading-6 text-ink/80">
              <Clock aria-hidden className="mt-1 h-4 w-4 shrink-0 text-accent-deep" />
              <div>
                {rich(t("<0>Op bestelling:</0> u vraagt deze artikelen gewoon mee aan; wij mailen u de levertermijn."), (c) => <strong className="text-ink">{c}</strong>)}<ul className="mt-1 list-disc space-y-0.5 pl-5 text-ink/65">
                  {notes.map((note) => (
                    <li key={note}>{tr(note)}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Link href={to("/shop/")} className="inline-flex items-center gap-1.5 font-medium text-accent hover:text-accent-deep">
              <ArrowLeft className="h-4 w-4" />{" "}{t("Verder winkelen")}</Link>
            <button type="button" onClick={clearCart} className="font-medium text-ink/55 hover:text-red-700">{t("Winkelmandje leegmaken")}</button>
          </div>
        </section>
      )}
      <section aria-label={canPay && !asRequest && !sent ? t("Afrekenen") : t("Bestelling versturen")} className="lg:sticky lg:top-24">
        {canPay && !asRequest && !sent ? (
          <CheckoutCard total={cartTotal(lines)} online={Boolean(checkout?.online)} href={checkoutHref} onRequest={() => setAsRequest(true)} />
        ) : (
          <>
            {canPay && !sent && (
              <button type="button" onClick={() => setAsRequest(false)} className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-deep hover:text-ink">
                <ArrowLeft aria-hidden className="h-4 w-4" />{" "}{t("Toch meteen afrekenen en betalen")}</button>
            )}
            <OrderRequestForm
              lines={requestLines}
              onOrder={sent ? sent.onOrder : onOrder.length > 0}
              place={place}
              onSent={() => {
                setSent({ onOrder: onOrder.length > 0 });
                clearCart();
              }}
            />
          </>
        )}
      </section>
    </div>
  );
}
