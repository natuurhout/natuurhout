/*
 * The two mails a request produces — a calculator quote, or an order for
 * products that are not in stock ("op bestelling", from a product page's
 * price list): the request itself for Natuurhout's inbox, and a confirmation
 * for the customer with an overview.
 * Everything that arrives from the browser is untrusted: it is validated and
 * clipped here and HTML-escaped wherever it is rendered.
 */

/** id: the variant id (orders from the price lists), priced again by the server. */
export type QuoteLine = { id?: number; group: string; label: string; detail: string; qty: number; unit: number | null };

export type Quote = {
  /**
   * "calculator": quote for a fence from the calculator; "vraag": free quote
   * request (offertepagina); "bestelling": order for products not in stock.
   */
  kind: "calculator" | "vraag" | "bestelling";
  /** Page the order was placed from (bestelling only). */
  page: string;
  /** A bestelling of products all in stock: an order to confirm, not a request for a delivery term. */
  inStock: boolean;
  name: string;
  email: string;
  phone: string;
  delivery: boolean;
  street: string;
  postcode: string;
  city: string;
  remarks: string;
  lines: QuoteLine[];
  total: number | null;
  /** Plain-text version of the whole request, as the calculator wrote it (always Dutch around the customer's own words). */
  text: string;
  /** "fr": sent from the French site. The confirmation then comes in French and Dutch. */
  lang: Lang;
  /** French site, free forms: the same text as the customer saw it. */
  textFr?: string;
  /**
   * Delivery priced by the Worker for this postcode (calculator quotes with
   * delivery, the same calculation as on the page and at checkout). Set on
   * the server only, never taken from the browser.
   */
  deliveryEstimate?: DeliveryEstimate | null;
  /**
   * A request with delivery but nothing priced (the offerte page, a question):
   * what delivery to this postcode costs with the Checkout settings, for
   * Natuurhout only (the customer did not see it). Set on the server only.
   */
  deliveryByPostcode?: PostcodeDelivery | null;
};

export type PostcodeDelivery = {
  /** "2980 Zoersel" */
  label: string;
  km: number | null;
  /** null: no delivery there (reason says why). */
  price: number | null;
  /** Minimum order value for this distance, if any. */
  minimum: number | null;
  reason: string;
};

/** One line for the plain text and the CRM. */
export function postcodeDeliveryText(d: PostcodeDelivery): string {
  const where = `${d.label}${d.km !== null ? ` (± ${Math.round(d.km)} km)` : ""}`;
  return d.price === null
    ? `Levering naar ${where}: ${d.reason}`
    : `Levering naar ${where}: ${d.price === 0 ? "gratis" : euro(d.price)}${d.minimum ? ` (vanaf een bestelling van ${euro(d.minimum)})` : ""}. Op basis van de postcode; de klant zag deze prijs niet.`;
}

export type DeliveryEstimate = {
  ok: boolean;
  price: number;
  /** "3090 Overijse" */
  label: string;
  km: number | null;
  /** Why delivery is not possible as asked (below the minimum, too far …). */
  reason: string;
  /** Below the minimum: what delivery costs once the order reaches it (the reason says so too). */
  atMinimum: number | null;
};

/** One line for the plain text and the CRM. */
export function deliveryText(d: DeliveryEstimate): string {
  const where = `${d.label}${d.km !== null ? ` (± ${Math.round(d.km)} km)` : ""}`;
  return d.ok
    ? `Levering naar ${where}: ${euro(d.price)}`
    : `Levering naar ${where}: niet mogelijk zoals gevraagd. ${d.reason}`;
}

import { logoImage, mascotImage, type EmailImage } from "@/lib/email-assets";
import type { Lang } from "@/lib/i18n";
import { DUTCH_VERSION, mailLanguages, mailText } from "@/lib/i18n/fr-mail";
import { frenchLine, frenchText } from "@/lib/i18n/order-texts";

/** On our own mails about an order or request from the French site. */
export const FRENCH_CUSTOMER = "Franstalige klant: antwoord in het Frans, bij voorkeur per mail.";

/** Attachments in the shape of Cloudflare Email Sending; inline images are referenced by cid: in the HTML. */
export type MailAttachment =
  | { disposition: "inline"; contentId: string; filename: string; type: string; content: string }
  | { disposition: "attachment"; contentId?: undefined; filename: string; type: string; content: string };
export type Mail = { subject: string; html: string; text: string; attachments: MailAttachment[] };

const INLINE_IMAGES: EmailImage[] = [logoImage, mascotImage];
const inlineAttachments = (): MailAttachment[] =>
  INLINE_IMAGES.map((i) => ({ disposition: "inline" as const, contentId: i.cid, filename: i.filename, type: "image/png", content: i.base64 }));

function img(i: EmailImage, alt: string): string {
  return `<img src="cid:${i.cid}" width="${i.width}" height="${i.height}" alt="${alt}" style="display:block;border:0;outline:none;text-decoration:none;width:${i.width}px;height:${i.height}px">`;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function num(value: unknown, max: number): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= max ? value : null;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function euro(n: number): string {
  return `€${n.toFixed(2).replace(".", ",")}`;
}

/** Validated quote, or the reason it is refused. */
export function parseQuote(body: Record<string, unknown>): Quote | { error: string } {
  const kind = body.kind === "bestelling" || body.kind === "vraag" ? body.kind : "calculator";
  const name = str(body.name, 200);
  const email = str(body.email, 200);
  const phone = str(body.phone, 40);
  const delivery = body.delivery === true;
  const text = str(body.text, 20_000);
  if (!EMAIL.test(email) || !text) return { error: "Een geldig e-mailadres en de aanvraag zijn verplicht." };
  // The calculator's quote needs only an e-mail address; a delivery also a name and phone number.
  // The other forms always ask for a name.
  if (kind === "calculator" ? delivery && (!name || !phone) : !name) {
    return { error: kind === "calculator" ? "Voor een levering zijn naam en telefoonnummer verplicht." : "Naam en een geldig e-mailadres zijn verplicht." };
  }
  if (kind === "bestelling" && delivery && !phone) return { error: "Voor een levering is een telefoonnummer verplicht." };

  const rawLines = Array.isArray(body.lines) ? body.lines.slice(0, 100) : [];
  const lines: QuoteLine[] = [];
  for (const raw of rawLines) {
    if (!raw || typeof raw !== "object") continue;
    const l = raw as Record<string, unknown>;
    const label = str(l.label, 300);
    const qty = num(l.qty, 100_000);
    if (!label || qty === null) continue;
    const id = typeof l.id === "number" && Number.isSafeInteger(l.id) ? l.id : undefined;
    lines.push({ id, group: str(l.group, 60) || "Overige", label, detail: str(l.detail, 300), qty, unit: num(l.unit, 100_000) });
  }

  const page = str(body.page, 200);
  return {
    kind,
    page: page.startsWith("/") ? page : "",
    inStock: kind === "bestelling" && body.inStock === true,
    name,
    email,
    phone,
    delivery,
    street: str(body.street, 200),
    postcode: str(body.postcode, 10),
    city: str(body.city, 100),
    remarks: str(body.remarks, 4_000),
    lines,
    total: num(body.total, 10_000_000),
    text,
    lang: body.lang === "fr" ? "fr" : "nl",
    ...(body.lang === "fr" && kind === "vraag" ? { textFr: str(body.textFr, 20_000) } : {}),
  };
}

/**
 * Photos sent with a free quote request: at most 4 JPEGs, which the browser
 * has already scaled down. Anything else is dropped, never trusted.
 */
export const MAX_PHOTOS = 4;
const MAX_PHOTO_BYTES = 1_200_000;
const MAX_PHOTOS_TOTAL = 3_200_000;

export function parsePhotos(body: Record<string, unknown>): MailAttachment[] {
  const raw = Array.isArray(body.photos) ? body.photos.slice(0, MAX_PHOTOS) : [];
  const photos: MailAttachment[] = [];
  let total = 0;
  for (const [i, item] of raw.entries()) {
    if (!item || typeof item !== "object") continue;
    const data = (item as Record<string, unknown>).data;
    if (typeof data !== "string" || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) continue;
    const bytes = Buffer.from(data, "base64");
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    if (!isJpeg || bytes.length > MAX_PHOTO_BYTES || total + bytes.length > MAX_PHOTOS_TOTAL) continue;
    total += bytes.length;
    photos.push({ disposition: "attachment", filename: `foto-${i + 1}.jpg`, type: "image/jpeg", content: data });
  }
  return photos;
}

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

const C = { ink: "#303130", soft: "#5f6368", line: "#e3e3e0", ground: "#f5f5f3", accent: "#D77D1F", dark: "#303130" };
const FONT = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif";

function linesTable(q: Quote, lang: Lang = "nl"): string {
  const t = mailText(lang);
  const say = lang === "fr" ? frenchLine : (text: string) => text;
  if (!q.lines.length) return "";
  const groups = [...new Set(q.lines.map((l) => l.group))];
  const rows = groups
    .map((g) => {
      const head = `<tr><td colspan="2" style="padding:14px 0 6px;${FONT};font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${C.soft}">${escapeHtml(say(g))}</td></tr>`;
      const items = q.lines
        .filter((l) => l.group === g)
        .map((l) => {
          const each = l.unit === null ? `${l.qty} ×` : `${l.qty} × ${euro(l.unit)}`;
          const sum = l.unit === null ? t("op aanvraag") : euro(l.qty * l.unit);
          return `<tr>
<td style="padding:8px 12px 8px 0;border-top:1px solid ${C.line};${FONT};font-size:14px;line-height:1.45;color:${C.ink};vertical-align:top">${escapeHtml(say(l.label))}${
            l.detail ? `<br><span style="font-size:12px;color:${C.soft}">${escapeHtml(say(l.detail))}</span>` : ""
          }<br><span style="font-size:12px;color:${C.soft}">${each}</span></td>
<td style="padding:8px 0;border-top:1px solid ${C.line};${FONT};font-size:14px;font-weight:600;color:${C.ink};text-align:right;vertical-align:top;white-space:nowrap">${sum}</td>
</tr>`;
        })
        .join("");
      return head + items;
    })
    .join("");
  const onRequest = q.lines.some((l) => l.unit === null);
  const totalRow =
    q.total === null
      ? ""
      : `<tr><td style="padding:12px 12px 12px 0;border-top:2px solid ${C.ink};${FONT};font-size:14px;font-weight:700;color:${C.ink}">${t(
          "{0}, incl. btw{1}",
          t(q.kind === "bestelling" ? "Totaal" : "Richtprijs materiaal"),
          onRequest ? ` ${t("(+ posten op aanvraag)")}` : "",
        )}</td><td style="padding:12px 0;border-top:2px solid ${C.ink};${FONT};font-size:16px;font-weight:700;color:${C.ink};text-align:right;white-space:nowrap">${euro(q.total)}</td></tr>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">${rows}${totalRow}</table>`;
}

function detailsTable(q: Quote, linkContact: boolean, lang: Lang = "nl"): string {
  const t = mailText(lang);
  const row = (label: string, value: string) =>
    `<tr><td style="padding:3px 16px 3px 0;${FONT};font-size:13px;color:${C.soft};vertical-align:top;white-space:nowrap">${label}</td><td style="padding:3px 0;${FONT};font-size:13px;color:${C.ink}">${value}</td></tr>`;
  const email = linkContact ? `<a href="mailto:${escapeHtml(q.email)}" style="color:${C.accent}">${escapeHtml(q.email)}</a>` : escapeHtml(q.email);
  const phone = q.phone ? (linkContact ? `<a href="tel:${escapeHtml(q.phone.replace(/[^\d+]/g, ""))}" style="color:${C.accent}">${escapeHtml(q.phone)}</a>` : escapeHtml(q.phone)) : "";
  const delivery = q.delivery
    ? t("Leveren aan {0}", escapeHtml([q.street, `${q.postcode} ${q.city}`.trim()].filter(Boolean).join(", ")))
    : t("Afhalen in Zele");
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse">${[
    q.name ? row(t("Naam"), escapeHtml(q.name)) : "",
    row("E-mail", email),
    phone ? row(t("Telefoon"), phone) : "",
    row(t("Levering"), delivery),
  ].join("")}</table>`;
}

/**
 * The delivery under the lines: the price the Worker calculated (and the total
 * with it), why it is not possible as asked, or, without an estimate, the
 * postcode to price it for.
 */
function deliveryBlock(q: Quote, inbox: boolean, lang: Lang = "nl"): string {
  const t = mailText(lang);
  if (!q.delivery) return "";
  const d = q.deliveryEstimate;
  if (!d) {
    if (!inbox) return "";
    const p = q.deliveryByPostcode;
    if (!p) return `<p style="margin:14px 0 0;${FONT};font-size:13px;color:${C.soft}">Levering gevraagd: bepaal de kosten op basis van postcode ${escapeHtml(q.postcode)}.</p>`;
    const at = `${escapeHtml(p.label)}${p.km !== null ? ` <span style="color:${C.soft}">(± ${Math.round(p.km)} km)</span>` : ""}`;
    const cellStyle = `${FONT};font-size:14px;color:${C.ink}`;
    const note =
      p.price === null
        ? escapeHtml(p.reason)
        : `Op basis van de postcode, met de instellingen van Checkout${p.minimum ? `, vanaf een bestelling van ${euro(p.minimum)}` : ""}. De klant zag deze prijs niet: de aanvraag had geen producten met prijs.`;
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-top:10px">
<tr><td style="padding:10px 12px 10px 0;border-top:1px solid ${C.line};${cellStyle}">Levering naar ${at}<br><span style="font-size:12px;color:${C.soft}">${note}</span></td>
<td style="padding:10px 0;border-top:1px solid ${C.line};${cellStyle};font-weight:600;text-align:right;white-space:nowrap;vertical-align:top">${p.price === null ? "niet mogelijk" : p.price === 0 ? "gratis" : euro(p.price)}</td></tr></table>`;
  }
  const where = `${escapeHtml(d.label)}${d.km !== null ? ` <span style="color:${C.soft}">(± ${Math.round(d.km)} km)</span>` : ""}`;
  const cell = `${FONT};font-size:14px;color:${C.ink}`;
  if (!d.ok) {
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-top:10px"><tr>
<td style="padding:10px 0;border-top:1px solid ${C.line};${cell};line-height:1.5"><strong>${t("Levering naar {0}", where)}</strong><br><span style="font-size:13px;color:${C.soft}">${t("Niet mogelijk zoals gevraagd.")} ${escapeHtml(lang === "fr" ? frenchText(d.reason) : d.reason)}</span></td></tr></table>`;
  }
  const withDelivery = q.total === null ? null : q.total + d.price;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-top:10px">
<tr><td style="padding:10px 12px 10px 0;border-top:1px solid ${C.line};${cell}">${t("Levering naar {0}", where)}${inbox ? `<br><span style="font-size:12px;color:${C.soft}">Berekend met de instellingen van Checkout, zoals de klant het op de site zag.</span>` : ""}</td>
<td style="padding:10px 0;border-top:1px solid ${C.line};${cell};font-weight:600;text-align:right;white-space:nowrap;vertical-align:top">${d.price === 0 ? t("gratis") : euro(d.price)}</td></tr>${
    withDelivery === null
      ? ""
      : `<tr><td style="padding:12px 12px 12px 0;border-top:2px solid ${C.ink};${FONT};font-size:14px;font-weight:700;color:${C.ink}">${t("Richtprijs incl. levering, incl. btw")}</td><td style="padding:12px 0;border-top:2px solid ${C.ink};${FONT};font-size:16px;font-weight:700;color:${C.ink};text-align:right;white-space:nowrap">${euro(withDelivery)}</td></tr>`
  }</table>`;
}

function remarksBlock(q: Quote, lang: Lang = "nl"): string {
  return q.remarks
    ? `<p style="margin:20px 0 6px;${FONT};font-size:13px;font-weight:700;color:${C.ink}">${mailText(lang)("Opmerkingen")}</p><p style="margin:0;${FONT};font-size:14px;line-height:1.55;color:${C.ink};white-space:pre-wrap">${escapeHtml(q.remarks)}</p>`
    : "";
}

/** Fallback when the request came without structured lines (e.g. an older page). */
function plainOverview(q: Quote, lang: Lang = "nl"): string {
  return `<pre style="margin:0;${FONT};font-size:13px;line-height:1.55;color:${C.ink};white-space:pre-wrap">${escapeHtml((lang === "fr" && q.textFr) || q.text)}</pre>`;
}

function frame(inner: string, lang: Lang = "nl"): string {
  return `<!doctype html><html lang="${lang}"><body style="margin:0;padding:0;background:${C.ground}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.ground}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid ${C.line};border-radius:6px">
<tr><td style="padding:16px 28px;background:#ffffff;border-bottom:3px solid ${C.accent};border-radius:6px 6px 0 0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td style="vertical-align:middle">${img(logoImage, "Natuurhout — scherpe prijzen tuinafsluitingen")}</td>
<td align="right" style="vertical-align:middle">${img(mascotImage, "")}</td>
</tr></table></td></tr>
<tr><td style="padding:28px">${inner}</td></tr>
<tr><td style="padding:18px 28px;border-top:1px solid ${C.line};${FONT};font-size:12px;line-height:1.6;color:${C.soft}">
Natuurhout · Adolf Van Der Moerenstraat 39, 9240 Zele<br>
052 55 88 58 · gsm 0473 74 09 26 · <a href="mailto:info@natuurhout.be" style="color:${C.soft}">info@natuurhout.be</a><br>
${mailText(lang)("Ma–vr 09:00–18:00 · za 09:00–12:00")}</td></tr>
</table></td></tr></table></body></html>`;
}

/* ------------------------------------------------------------------ */
/* The two mails                                                       */
/* ------------------------------------------------------------------ */

/** Who sent it: the name, or the e-mail address when a quote came without one. */
const who = (q: Quote) => q.name || q.email;

/** A question from the contact page's form (kind "vraag", sent from /contact/). */
export const isContactMessage = (q: Pick<Quote, "kind" | "page">) => q.kind === "vraag" && q.page === "/contact/";

export function internalMail(q: Quote, photos: MailAttachment[] = []): Mail {
  const order = q.kind === "bestelling";
  const photoNote = photos.length
    ? ` ${photos.length === 1 ? "De klant stuurde 1 foto mee" : `De klant stuurde ${photos.length} foto's mee`} (in bijlage).`
    : "";
  const inner = `<p style="margin:0 0 4px;${FONT};font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${C.accent}">${
    order ? (q.inStock ? "Nieuwe bestelling" : "Nieuwe aanvraag op bestelling") : isContactMessage(q) ? "Nieuwe vraag via de contactpagina" : "Nieuwe offerteaanvraag"
  }</p>
<p style="margin:0 0 18px;${FONT};font-size:14px;color:${C.soft}">${
    order
      ? `${
          q.inStock
            ? `Alles op voorraad. Bevestig de bestelling aan ${escapeHtml(who(q))} met de afspraak voor levering of afhalen en hoe u betaalt door deze mail te beantwoorden.`
            : `Deze artikelen zijn niet (allemaal) op voorraad. Laat ${escapeHtml(who(q))} de levertermijn weten door deze mail te beantwoorden.`
        }${q.page ? ` Besteld via ${escapeHtml(q.page)}.` : ""}`
      : `Beantwoord deze mail om ${escapeHtml(who(q))} rechtstreeks te antwoorden.${photoNote}`
  }</p>
${q.lang === "fr" ? `<p style="margin:0 0 18px;padding:10px 14px;background:#fbeedd;border-radius:6px;${FONT};font-size:14px;font-weight:700;color:${C.ink}">${FRENCH_CUSTOMER}</p>` : ""}${detailsTable(q, true)}
<div style="margin-top:22px">${q.lines.length ? linesTable(q) : plainOverview(q)}</div>
${deliveryBlock(q, true)}
${remarksBlock(q)}`;
  const subject = order
    ? `${q.inStock ? "Bestelling" : "Aanvraag op bestelling"} – ${who(q)}`
    : isContactMessage(q)
      ? `Vraag via de contactpagina – ${who(q)}`
      : q.kind === "vraag"
        ? `Offerteaanvraag – ${who(q)}`
        : `Offerteaanvraag afsluiting – ${who(q)}`;
  const body = !q.deliveryEstimate && q.deliveryByPostcode ? `${q.text}\n\n${postcodeDeliveryText(q.deliveryByPostcode)}` : q.text;
  return {
    subject: q.lang === "fr" ? `${subject} [FR]` : subject,
    html: frame(inner),
    text: q.lang === "fr" ? `${FRENCH_CUSTOMER}\n\n${body}` : body,
    attachments: [...inlineAttachments(), ...photos],
  };
}

/** The request in plain text for the customer: French is put together from the lines, the rest is what the form sent. */
function overviewText(q: Quote, lang: Lang): string {
  if (lang === "nl") return q.text;
  if (!q.lines.length) return q.textFr || q.text;
  const t = mailText(lang);
  return [
    ...q.lines.map((l) => `- ${l.qty} × ${frenchLine(l.label)}${l.detail ? ` (${frenchLine(l.detail)})` : ""}: ${l.unit === null ? t("op aanvraag") : euro(l.qty * l.unit)}`),
    ...(q.total === null ? [] : [`${t("Totaal incl. btw")}: ${euro(q.total)}`]),
    ...(q.deliveryEstimate?.ok ? [`${t("Levering naar {0}", q.deliveryEstimate.label)}: ${q.deliveryEstimate.price === 0 ? t("gratis") : euro(q.deliveryEstimate.price)}`] : []),
    ...(q.remarks ? ["", `${t("Opmerkingen")}: ${q.remarks}`] : []),
  ].join("\n");
}

/** The customer's confirmation; from the French site in French, with the same in Dutch below. */
export function confirmationMail(q: Quote): Mail {
  const [first, dutch] = mailLanguages(q.lang).map((lang) => confirmation(q, lang));
  if (!dutch) return { subject: first.subject, html: frame(first.inner), text: first.text, attachments: inlineAttachments() };
  return {
    subject: `${first.subject} | ${dutch.subject}`,
    html: frame(
      `${first.inner}<div lang="nl" style="margin:32px 0 0;padding:20px 0 0;border-top:2px solid ${C.accent}"><p style="margin:0 0 14px;${FONT};font-size:12px;color:${C.soft}">${DUTCH_VERSION}</p>${dutch.inner}</div>`,
      "fr",
    ),
    text: `${first.text}\n\n----------\n${DUTCH_VERSION}\n\n${dutch.text}`,
    attachments: inlineAttachments(),
  };
}

function confirmation(q: Quote, lang: Lang): { subject: string; inner: string; text: string } {
  const t = mailText(lang);
  const first = q.name.split(/\s+/)[0] || q.name || (lang === "fr" ? "" : "klant");
  const hi = first ? t("Beste {0},", first) : t("Beste klant,");
  const order = q.kind === "bestelling";
  const thanks = order
    ? q.inStock
      ? t("Bedankt voor uw bestelling. We hebben ze goed ontvangen en bevestigen ze zo snel mogelijk per mail, met de afspraak voor levering of afhalen en hoe u betaalt.")
      : t("Bedankt voor uw aanvraag. We hebben ze goed ontvangen en bekijken ze zo snel mogelijk. U krijgt per mail de levertermijn en het verdere verloop van uw bestelling.")
    : isContactMessage(q)
      ? t("Bedankt voor uw bericht. We hebben het goed ontvangen en antwoorden zo snel mogelijk op dit e-mailadres.")
      : q.kind === "vraag"
        ? t("Bedankt voor uw offerteaanvraag. We hebben ze goed ontvangen en behandelen ze zo snel mogelijk. U krijgt onze offerte op dit e-mailadres.")
      : t("Bedankt voor uw offerteaanvraag via onze afsluitingscalculator. We hebben ze goed ontvangen en behandelen ze zo snel mogelijk. U krijgt onze offerte op dit e-mailadres.");
  const footnote = q.kind === "vraag"
    ? q.delivery
      ? t("De leveringskosten (op basis van uw postcode) nemen we op in uw offerte.")
      : ""
    : order
    ? t(
        "Prijzen incl. btw. {0}{1} bevestigen we per mail.",
        t(q.inStock ? "De afspraak voor levering of afhalen" : "De levertermijn"),
        q.delivery ? ` ${t("en de leveringskosten (op basis van uw postcode)")}` : "",
      )
    : t(
        "Dit zijn richtprijzen incl. btw op basis van onze actuele webshopprijzen. Voorraad, maatwerk{0} bevestigen we in uw offerte.",
        q.delivery ? ` ${t(q.deliveryEstimate ? "en de levering" : "en de leveringskosten (op basis van uw postcode)")}` : "",
      );
  const inner = `<p style="margin:0 0 14px;${FONT};font-size:16px;color:${C.ink}">${escapeHtml(hi)}</p>
<p style="margin:0 0 12px;${FONT};font-size:15px;line-height:1.6;color:${C.ink}">${thanks}</p>
<p style="margin:0 0 22px;${FONT};font-size:15px;line-height:1.6;color:${C.ink}">${t("Iets vergeten of wilt u iets aanpassen? Antwoord gewoon op deze mail.")}</p>
<p style="margin:0 0 4px;${FONT};font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${C.accent}">${t("Overzicht van uw aanvraag")}</p>
${q.lines.length ? linesTable(q, lang) : plainOverview(q, lang)}
${deliveryBlock(q, false, lang)}
${footnote ? `<p style="margin:12px 0 0;${FONT};font-size:12px;line-height:1.55;color:${C.soft}">${footnote}</p>` : ""}
<p style="margin:22px 0 8px;${FONT};font-size:13px;font-weight:700;color:${C.ink}">${t("Uw gegevens")}</p>
${detailsTable(q, false, lang)}
${remarksBlock(q, lang)}
<p style="margin:26px 0 0;${FONT};font-size:15px;line-height:1.6;color:${C.ink}">${t("Met vriendelijke groeten,")}<br><strong>${t("Het team van Natuurhout")}</strong></p>`;
  const text = [
    hi,
    "",
    thanks,
    t("Iets vergeten of wilt u iets aanpassen? Antwoord gewoon op deze mail."),
    "",
    t("Overzicht van uw aanvraag"),
    "-------------------------",
    overviewText(q, lang),
    "",
    t("Met vriendelijke groeten,"),
    t("Het team van Natuurhout"),
    "Adolf Van Der Moerenstraat 39, 9240 Zele · 052 55 88 58 · gsm 0473 74 09 26 · info@natuurhout.be",
  ].join("\n");
  const subject = order
    ? q.inStock
      ? t("Bedankt voor uw bestelling – Natuurhout")
      : t("Bedankt voor uw aanvraag – Natuurhout")
    : isContactMessage(q)
      ? t("Bedankt voor uw bericht – Natuurhout")
      : t("Bedankt voor uw offerteaanvraag – Natuurhout");
  return { subject, inner, text };
}
