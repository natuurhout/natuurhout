/*
 * The shop's e-mails to customers, sent from offerte@natuurhout.be through
 * Email Sending (the EMAIL binding) with the PDF attached:
 * - payment request: order confirmed, pay by transfer (iBanFirst IBAN + reference);
 * - invoice / credit note;
 * - order received (online payment, at once: the invoice follows once paid).
 * An order placed in French (orders.lang) gets every mail in both languages,
 * French first (bothLanguages). Reply-To is Natuurhout's inbox. Plus the mail to Natuurhout's own inbox for
 * a webshop order (shopInboxMail): what was ordered, by whom, paid or not.
 */

import { escapeHtml, FRENCH_CUSTOMER, type MailAttachment } from "../../src/lib/quote-email";
import { logoImage } from "../../src/lib/email-assets";
import { paidVia, type LineRow, type OrderRow } from "./orders";
import { formatIban, type ShopSettings } from "./settings";
import { ADDRESS, PHONE } from "../../src/lib/contact";
import { HOURS_TEXT } from "../../src/lib/opening-hours";
import { translate, type Lang } from "../../src/lib/i18n";
import { DUTCH_VERSION, mailLanguages, mailText } from "../../src/lib/i18n/fr-mail";
import { frenchLine, frenchText } from "../../src/lib/i18n/order-texts";

export type ShopMail = {
  subject: string;
  html: string;
  text: string;
  attachments: MailAttachment[];
  /** No BCC to the inbox: the inbox already gets its own mail about this order. */
  noCopy?: boolean;
};

const eur = (n: number) => `€ ${n.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
const FONT = "font-family:Arial,Helvetica,sans-serif";

const heading = (title: string) => `<h1 style="${FONT};font-size:21px;margin:0 0 14px;color:#2b2f32">${escapeHtml(title)}</h1>`;

function layout(title: string, body: string, lang: Lang = "nl"): string {
  return `<!doctype html><html lang="${lang}"><body style="margin:0;background:#f5f5f3;padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fff;border-radius:12px;border-top:5px solid #d77d1f">
<tr><td style="padding:28px 28px 8px"><img src="cid:${logoImage.cid}" width="${logoImage.width}" height="${logoImage.height}" alt="Natuurhout" style="display:block;border:0"></td></tr>
<tr><td style="padding:12px 28px 28px;${FONT};font-size:15px;line-height:1.55;color:#2b2f32">
${heading(title)}${body}</td></tr></table>
<p style="${FONT};font-size:12px;color:#888;margin:14px 0 0">Natuurhout · natuurhout.be</p></td></tr></table></body></html>`;
}

type Version = { subject: string; title: string; body: string; text: string };

/** The mail in the customer's language; an order in French also gets the Dutch version below. */
function bothLanguages(orderLang: string | null | undefined, version: (lang: Lang) => Version): Pick<ShopMail, "subject" | "html" | "text"> {
  const [first, dutch] = mailLanguages(orderLang).map(version);
  if (!dutch) return { subject: first.subject, html: layout(first.title, first.body), text: first.text };
  return {
    subject: `${first.subject} | ${dutch.subject}`,
    html: layout(
      first.title,
      `${first.body}<div lang="nl" style="margin:32px 0 0;padding:20px 0 0;border-top:2px solid #d77d1f"><p style="margin:0 0 12px;${FONT};font-size:12px;color:#6b7076">${DUTCH_VERSION}</p>${heading(dutch.title)}${dutch.body}</div>`,
      "fr",
    ),
    text: `${first.text}\n\n----------\n${DUTCH_VERSION}\n\n${dutch.text}`,
  };
}

/** A line's product and label in the mail's language (delivery: only our own words around the place name). */
export function lineTexts<T extends { product: string; label: string }>(line: T, lang: Lang): T {
  if (lang === "nl") return line;
  const french = line.product === "Levering" ? frenchText : frenchLine;
  return { ...line, product: french(line.product), label: french(line.label) };
}

const lineName = (l: Pick<LineRow, "product" | "label">) => (l.product && l.product !== l.label ? `${l.product} – ${l.label}` : l.label);

function linesHtml(allLines: LineRow[], total: number, notes = false, lang: Lang = "nl"): string {
  const lines = allLines.map((l) => lineTexts(l, lang));
  const rows = lines
    .map(
      (l) => `<tr><td style="padding:8px 8px 8px 0;border-bottom:1px solid #eee;${FONT};font-size:14px">${escapeHtml(lineName(l))}${
        notes && l.note ? `<br><span style="font-size:12px;color:#b5651d">${escapeHtml(l.note)}</span>` : ""
      }</td>
<td style="padding:8px;border-bottom:1px solid #eee;${FONT};font-size:14px;text-align:right;white-space:nowrap">${l.qty} ×</td>
<td style="padding:8px 0;border-bottom:1px solid #eee;${FONT};font-size:14px;text-align:right;white-space:nowrap">${eur(l.qty * l.unit)}</td></tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:8px 0 4px">${rows}
<tr><td colspan="2" style="padding:10px 8px 0 0;${FONT};font-size:15px;font-weight:700">${mailText(lang)("Totaal incl. btw")}</td><td style="padding:10px 0 0;${FONT};font-size:15px;font-weight:700;text-align:right;white-space:nowrap">${eur(total)}</td></tr></table>`;
}

function paymentHtml(s: ShopSettings, amount: number, reference: string, lang: Lang): string {
  const t = mailText(lang);
  const row = (k: string, v: string) =>
    `<tr><td style="padding:3px 16px 3px 0;${FONT};font-size:14px;color:#6b7076">${k}</td><td style="padding:3px 0;${FONT};font-size:14px;font-weight:700">${escapeHtml(v)}</td></tr>`;
  return `<div style="background:#fbeedd;border-radius:10px;padding:16px 18px;margin:18px 0">
<p style="margin:0 0 8px;${FONT};font-size:15px;font-weight:700">${t("Betalen via overschrijving")}</p>
<table role="presentation" cellpadding="0" cellspacing="0">${row(t("Bedrag"), eur(amount))}${row(t("Begunstigde"), s.accountHolder || s.company)}${row("IBAN", formatIban(s.iban))}${row(
    "BIC",
    s.bic.toUpperCase(),
  )}${row(t("Mededeling"), reference)}</table>
<p style="margin:10px 0 0;${FONT};font-size:13px;color:#6b7076">${t("Gebruik de gestructureerde mededeling, dan koppelen we uw betaling meteen aan uw bestelling. In de PDF staat een QR-code die u met uw bank-app kunt scannen.")}</p></div>`;
}

function button(href: string, label: string): string {
  return `<p style="margin:18px 0"><a href="${escapeHtml(href)}" style="display:inline-block;background:#d77d1f;color:#fff;text-decoration:none;font-weight:700;padding:11px 20px;border-radius:999px;${FONT};font-size:14px">${escapeHtml(label)}</a></p>`;
}

const logo: MailAttachment = { disposition: "inline", contentId: logoImage.cid, filename: logoImage.filename, type: "image/png", content: logoImage.base64 };
const pdf = (filename: string, content: string): MailAttachment => ({ disposition: "attachment", filename, type: "application/pdf", content });
const firstName = (name: string) => name.trim().split(/\s+/)[0] || "";
const greeting = (order: OrderRow, lang: Lang) => (firstName(order.name) ? mailText(lang)("Beste {0},", firstName(order.name)) : mailText(lang)("Beste klant,"));
const regards = (s: ShopSettings, lang: Lang) => `<p style="margin:0">${mailText(lang)("Met vriendelijke groeten,")}<br>${escapeHtml(s.company)}</p>`;
const textLines = (lines: LineRow[], lang: Lang) => lines.map((l) => `- ${l.qty} × ${lineName(lineTexts(l, lang))}: ${eur(l.qty * l.unit)}`);

export function paymentRequestMail(order: OrderRow, lines: LineRow[], s: ShopSettings, pdfB64: string, message: string): ShopMail {
  const mail = bothLanguages(order.lang, (lang) => {
    const t = mailText(lang);
    const hi = greeting(order, lang);
    const when = order.delivery
      ? t("We nemen contact op om de levering af te spreken zodra de betaling binnen is.")
      : t("Zodra de betaling binnen is, laten we weten wanneer u de bestelling in Zele kunt afhalen.");
    return {
      subject: t("Bestelling {0} bevestigd – betaalgegevens", order.number),
      title: t("Bestelling {0} bevestigd", order.number),
      body: `<p style="margin:0 0 12px">${escapeHtml(hi)}</p><p style="margin:0 0 12px">${t("Bedankt voor uw bestelling. Hieronder het overzicht en de betaalgegevens; de bestelbevestiging zit als PDF in bijlage.")}</p>
${message ? `<p style="margin:0 0 12px;white-space:pre-line">${escapeHtml(message)}</p>` : ""}${linesHtml(lines, order.total, false, lang)}${paymentHtml(s, order.total, order.ogm, lang)}
<p style="margin:0 0 12px">${when}</p>${regards(s, lang)}`,
      text: [
        hi,
        "",
        t("Bedankt voor uw bestelling {0}. De bestelbevestiging zit als PDF in bijlage.", order.number),
        message ? `\n${message}` : "",
        "",
        ...textLines(lines, lang),
        `${t("Totaal incl. btw")}: ${eur(order.total)}`,
        "",
        `${t("Betalen via overschrijving")}:`,
        `${t("Bedrag")}: ${eur(order.total)}`,
        `${t("Begunstigde")}: ${s.accountHolder || s.company}`,
        `IBAN: ${formatIban(s.iban)}`,
        `BIC: ${s.bic.toUpperCase()}`,
        `${t("Mededeling")}: ${order.ogm}`,
        "",
        when,
        "",
        t("Met vriendelijke groeten,"),
        s.company,
      ].join("\n"),
    };
  });
  return { ...mail, attachments: [logo, pdf(`Natuurhout-bestelling-${order.number}.pdf`, pdfB64)] };
}

export function invoiceMail(order: OrderRow, number: string, type: "factuur" | "creditnota", total: number, s: ShopSettings, pdfB64: string): ShopMail {
  const invoice = type === "factuur";
  const paid = invoice && order.paid_at;
  const via = paid ? paidVia(order) : null;
  const mail = bothLanguages(order.lang, (lang) => {
    const t = mailText(lang);
    const hi = greeting(order, lang);
    const paidLine = via ? t("Deze factuur is betaald via {0}, bedankt!", lang === "fr" ? frenchText(via) : via) : t("Deze factuur is betaald, bedankt!");
    const what = t(
      invoice ? "In bijlage vindt u de factuur {0} voor bestelling {1} ({2})." : "In bijlage vindt u de creditnota {0} voor bestelling {1} ({2}).",
      number,
      order.number,
      eur(Math.abs(total)),
    );
    return {
      subject: t(invoice ? "Factuur {0} – Natuurhout" : "Creditnota {0} – Natuurhout", number),
      title: t(invoice ? "Factuur {0}" : "Creditnota {0}", number),
      body: `<p style="margin:0 0 12px">${escapeHtml(hi)}</p><p style="margin:0 0 12px">${escapeHtml(what)}</p>
${invoice && !paid ? paymentHtml(s, total, order.ogm, lang) : paid ? `<p style="margin:0 0 12px">${escapeHtml(paidLine)}</p>` : ""}
${regards(s, lang)}`,
      text: [hi, "", what, paid ? paidLine : "", "", t("Met vriendelijke groeten,"), s.company].join("\n"),
    };
  });
  return { ...mail, attachments: [logo, pdf(`Natuurhout-${type}-${number}.pdf`, pdfB64)] };
}

/*
 * Natuurhout's own mail about a webshop order (Xander, Nov 2026): everything
 * to start preparing it (products with a gate's size and hinges, delivery,
 * customer, remarks) and, in the subject, whether it is paid yet.
 */
export type InboxState =
  | { kind: "transfer" }
  | { kind: "online"; test: boolean }
  | { kind: "paid"; how: string; amount: number; test: boolean }
  /** An online payment still not completed an hour after the order (sweepUnpaid). */
  | { kind: "unpaid"; status: string | null; test: boolean };

export function shopInboxMail(order: OrderRow, lines: LineRow[], state: InboxState, adminUrl: string): ShopMail {
  const french = order.lang === "fr";
  const test = `${french ? " [FR]" : ""}${state.kind !== "transfer" && state.test ? " [TEST]" : ""}`;
  const subject =
    state.kind === "paid"
      ? `Betaald: bestelling ${order.number} – ${order.name} – klaarzetten${test}`
      : state.kind === "unpaid"
        ? `Niet betaald: bestelling ${order.number} – ${order.name} – klant contacteren?${test}`
        : `Nieuwe bestelling ${order.number} – ${order.name} – wacht op ${state.kind === "online" ? "online betaling" : "overschrijving"}${test}`;
  const status =
    state.kind === "unpaid"
      ? {
          bg: "#fdecea",
          color: "#a3261b",
          title: "Online betaling niet afgerond",
          body: `Een uur na de bestelling is de online betaling nog niet gelukt${state.status ? ` (MultiSafepay: ${state.status})` : ""}. De klant kreeg een mail met een link om opnieuw te betalen of via overschrijving. Bel of mail de klant gerust. Betaalt de klant alsnog, dan krijg je de mail "Betaald"; anders wordt de bestelling na 3 dagen vanzelf geannuleerd.`,
        }
      : state.kind === "paid"
      ? { bg: "#e3f4e8", color: "#1d6b35", title: `Betaald: ${eur(state.amount)}`, body: `Betaald ${state.how}. De klant kreeg de factuur per mail; ze zit ook in bijlage (niet bij een testbetaling). Deze bestelling mag klaargezet worden.` }
      : state.kind === "online"
        ? {
            bg: "#fbeedd",
            color: "#8a4b0f",
            title: "Wacht op online betaling",
            body: "De klant is doorgestuurd naar MultiSafepay. Zodra de betaling bevestigd is, krijg je een tweede mail \"Betaald\". Niet betaald na 3 dagen: de bestelling wordt vanzelf geannuleerd.",
          }
        : {
            bg: "#fbeedd",
            color: "#8a4b0f",
            title: "Wacht op overschrijving",
            body: `De klant kreeg de betaalgegevens met mededeling ${order.ogm}. Duid de betaling aan in de backend (Betaling ontvangen) zodra ze binnen is.`,
          };
  const where = order.delivery ? `Leveren: ${order.street}, ${order.postcode} ${order.city}` : "Afhalen in Zele";
  const customer = [
    `<strong>${escapeHtml(order.name)}</strong>${order.company ? ` · ${escapeHtml(order.company)}${order.vat_number ? ` (${escapeHtml(order.vat_number)})` : ""}` : ""}`,
    `<a href="mailto:${escapeHtml(order.email)}" style="color:#b5651d">${escapeHtml(order.email)}</a>${order.phone ? ` · <a href="tel:${escapeHtml(order.phone.replace(/[^+\d]/g, ""))}" style="color:#b5651d">${escapeHtml(order.phone)}</a>` : ""}`,
    escapeHtml(where),
    ...(french ? [`<strong>${FRENCH_CUSTOMER}</strong>`] : []),
  ].join("<br>");
  const html = layout(
    state.kind === "paid" ? `Bestelling ${order.number} betaald` : state.kind === "unpaid" ? `Bestelling ${order.number} niet betaald` : `Nieuwe bestelling ${order.number}`,
    `<div style="background:${status.bg};border-radius:10px;padding:14px 18px;margin:0 0 18px">
<p style="margin:0 0 4px;${FONT};font-size:15px;font-weight:700;color:${status.color}">${escapeHtml(status.title)}</p>
<p style="margin:0;${FONT};font-size:14px;color:#2b2f32">${escapeHtml(status.body)}</p></div>
<p style="margin:0 0 6px;${FONT};font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#6b7076">Klant</p>
<p style="margin:0 0 18px">${customer}</p>
${order.remarks ? `<p style="margin:0 0 6px;${FONT};font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#6b7076">Opmerkingen</p><p style="margin:0 0 18px;white-space:pre-line">${escapeHtml(order.remarks)}</p>` : ""}
<p style="margin:0 0 2px;${FONT};font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#6b7076">Bestelling</p>
${linesHtml(lines, order.total, true)}
${button(adminUrl, "Open in beheer")}
<p style="margin:0;${FONT};font-size:13px;color:#6b7076">Antwoorden op deze mail gaat naar de klant.</p>`,
  );
  const text = [
    `${state.kind === "paid" ? `Bestelling ${order.number} betaald` : state.kind === "unpaid" ? `Bestelling ${order.number} niet betaald` : `Nieuwe bestelling ${order.number}`}${test}`,
    "",
    `${status.title}. ${status.body}`,
    "",
    `Klant: ${order.name}${order.company ? `, ${order.company}${order.vat_number ? ` (${order.vat_number})` : ""}` : ""}`,
    `${order.email}${order.phone ? ` · ${order.phone}` : ""}`,
    where,
    ...(french ? [FRENCH_CUSTOMER] : []),
    order.remarks ? `\nOpmerkingen:\n${order.remarks}` : "",
    "",
    "Bestelling:",
    ...lines.map((l) => `- ${l.qty} × ${lineName(l)}: ${eur(l.qty * l.unit)}${l.note ? ` (${l.note})` : ""}`),
    `Totaal incl. btw: ${eur(order.total)}`,
    "",
    adminUrl,
  ].join("\n");
  return { subject, html, text, attachments: [logo] };
}

/** To the customer at once for an online payment: the order, and a way back to pay if it did not go through. */
export function orderReceivedMail(order: OrderRow, lines: LineRow[], s: ShopSettings, payUrl: string): ShopMail {
  const mail = bothLanguages(order.lang, (lang) => {
    const t = mailText(lang);
    const hi = greeting(order, lang);
    const when = order.delivery
      ? t("Wij voeren de leveringen zelf uit en contacteren u op voorhand wanneer we komen leveren.")
      : t("We laten u weten wanneer u de bestelling in Zele kunt afhalen.");
    return {
      subject: t("Bestelling {0} ontvangen – Natuurhout", order.number),
      title: t("Bestelling {0} ontvangen", order.number),
      body: `<p style="margin:0 0 12px">${escapeHtml(hi)}</p><p style="margin:0 0 12px">${t("Bedankt voor uw bestelling. Zodra uw online betaling bevestigd is, krijgt u de factuur per mail.")}</p>
${linesHtml(lines, order.total, false, lang)}
<p style="margin:16px 0 0">${t("Betaling niet afgerond? Via deze knop betaalt u opnieuw, of kiest u voor een overschrijving.")}</p>${button(payUrl, t("Mijn bestelling bekijken"))}
<p style="margin:0 0 12px">${when}</p>${regards(s, lang)}`,
      text: [
        hi,
        "",
        t("Bedankt voor uw bestelling {0}. Zodra uw online betaling bevestigd is, krijgt u de factuur per mail.", order.number),
        "",
        ...textLines(lines, lang),
        `${t("Totaal incl. btw")}: ${eur(order.total)}`,
        "",
        t("Betaling niet afgerond? Betaal opnieuw of kies een overschrijving: {0}", payUrl),
        "",
        when,
        "",
        t("Met vriendelijke groeten,"),
        s.company,
      ].join("\n"),
    };
  });
  return { ...mail, attachments: [logo], noCopy: true };
}

/*
 * "Klaar om af te halen" / "Klaar voor levering" in the backend (Xander, Nov 2026):
 * tells the customer the order is ready, with what is in it; for pickup the
 * address in Zele and the opening hours, for delivery that we call to agree a day.
 */
export function readyMail(order: OrderRow, lines: LineRow[], s: ShopSettings): ShopMail {
  const goods = lines.filter((l) => l.product !== "Levering");
  const address = [order.street, [order.postcode, order.city].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  const mail = bothLanguages(order.lang, (lang) => {
    const t = mailText(lang);
    const hi = greeting(order, lang);
    const own = goods.map((l) => lineTexts(l, lang));
    const hoursText = HOURS_TEXT.map((h) => ({ days: translate(lang, h.days), hours: translate(lang, h.hours) }));
    const appointment = t("Wij voeren de leveringen zelf uit. We contacteren u om een leverdag af te spreken{0}.", order.phone ? ` ${t("(op {0})", order.phone)}` : "");
    const list = own.map((l) => `<li style="margin:0 0 4px">${l.qty} × ${escapeHtml(lineName(l))}</li>`).join("");
    const hours = hoursText.map((h) => `<tr><td style="padding:2px 16px 2px 0;${FONT};font-size:14px;color:#6b7076">${escapeHtml(h.days)}</td><td style="padding:2px 0;${FONT};font-size:14px">${escapeHtml(h.hours)}</td></tr>`).join("");
    const pickup = `<div style="background:#fbeedd;border-radius:10px;padding:16px 18px;margin:18px 0">
<p style="margin:0 0 6px;${FONT};font-size:15px;font-weight:700">${t("Afhalen in Zele")}</p>
<p style="margin:0 0 10px;${FONT};font-size:14px"><a href="${escapeHtml(ADDRESS.maps)}" style="color:#b5651d">${escapeHtml(ADDRESS.street)}, ${escapeHtml(ADDRESS.city)}</a></p>
<table role="presentation" cellpadding="0" cellspacing="0">${hours}</table>
<p style="margin:10px 0 0;${FONT};font-size:13px;color:#6b7076">${escapeHtml(t("Vermeld uw bestelnummer {0}. We helpen u graag met inladen.", order.number))}</p></div>`;
    const delivery = `<div style="background:#fbeedd;border-radius:10px;padding:16px 18px;margin:18px 0">
<p style="margin:0 0 6px;${FONT};font-size:15px;font-weight:700">${t("Levering")}</p>
<p style="margin:0;${FONT};font-size:14px">${escapeHtml(appointment)}</p>
<p style="margin:6px 0 0;${FONT};font-size:14px;color:#6b7076">${escapeHtml(t("Leveradres: {0}", address))}</p></div>`;
    return {
      subject: t(order.delivery ? "Bestelling {0} klaar voor levering – Natuurhout" : "Bestelling {0} staat klaar om af te halen – Natuurhout", order.number),
      title: t("Uw bestelling {0} staat klaar", order.number),
      body: `<p style="margin:0 0 12px">${escapeHtml(hi)}</p><p style="margin:0 0 12px">${t(
        order.delivery ? "Goed nieuws: uw bestelling is klaar voor levering." : "Goed nieuws: uw bestelling staat klaar om af te halen.",
      )}</p>
<ul style="margin:0 0 4px;padding-left:20px">${list}</ul>
${order.delivery ? delivery : pickup}
<p style="margin:0 0 12px">${t("Vragen? Antwoord gewoon op deze mail of bel ons op {0}.", escapeHtml(PHONE.label))}</p>${regards(s, lang)}`,
      text: [
        hi,
        "",
        t(order.delivery ? "Uw bestelling {0} is klaar voor levering." : "Uw bestelling {0} staat klaar om af te halen.", order.number),
        "",
        ...own.map((l) => `- ${l.qty} × ${lineName(l)}`),
        "",
        ...(order.delivery
          ? [appointment, t("Leveradres: {0}", address)]
          : [`${t("Afhalen in Zele")}: ${ADDRESS.street}, ${ADDRESS.city}`, ...hoursText.map((h) => `${h.days}: ${h.hours}`), t("Vermeld uw bestelnummer {0}.", order.number)]),
        "",
        t("Vragen? Antwoord op deze mail of bel {0}.", PHONE.label),
        "",
        t("Met vriendelijke groeten,"),
        s.company,
      ].join("\n"),
    };
  });
  return { ...mail, attachments: [logo] };
}

/*
 * Cancelled and/or refunded (backend, Xander Nov 2026): what happens to the
 * money, with the credit note attached when there is one.
 */
export type RefundState =
  | { kind: "none" } // nothing was paid
  | { kind: "pending"; amount: number } // paid, refund still to do
  | { kind: "online"; amount: number; method: string } // refunded through MultiSafepay
  | { kind: "transfer"; amount: number }; // refunded by bank transfer

export function cancelMail(order: OrderRow, s: ShopSettings, opts: { cancelled: boolean; refund: RefundState; credit?: { number: string; pdf: string } }): ShopMail {
  const r = opts.refund;
  const mail = bothLanguages(order.lang, (lang) => {
    const t = mailText(lang);
    const hi = greeting(order, lang);
    const money =
      r.kind === "online"
        ? t(
            "We hebben {0} teruggestort via MultiSafepay, op dezelfde manier als u betaalde{1}. Afhankelijk van uw bank staat het bedrag binnen enkele werkdagen op uw rekening.",
            eur(r.amount),
            r.method ? ` (${lang === "fr" ? frenchText(r.method) : r.method})` : "",
          )
        : r.kind === "transfer"
          ? t("We hebben {0} teruggestort op uw rekening. Afhankelijk van uw bank ziet u het binnen enkele werkdagen.", eur(r.amount))
          : r.kind === "pending"
            ? t("U betaalde al {0}: dat bedrag storten we zo snel mogelijk terug. We laten u weten wanneer het gebeurd is.", eur(r.amount))
            : t("U hoeft niets te betalen.");
    const intro = t(opts.cancelled ? "Uw bestelling {0} is geannuleerd." : "Goed nieuws over uw geannuleerde bestelling {0}.", order.number);
    const credit = opts.credit ? t("In bijlage vindt u de creditnota {0}.", opts.credit.number) : "";
    return {
      subject: t(opts.cancelled ? "Bestelling {0} geannuleerd – Natuurhout" : "Terugbetaling bestelling {0} – Natuurhout", order.number),
      title: t(opts.cancelled ? "Bestelling {0} geannuleerd" : "Terugbetaling bestelling {0}", order.number),
      body: `<p style="margin:0 0 12px">${escapeHtml(hi)}</p><p style="margin:0 0 12px">${escapeHtml(intro)}</p>
<div style="background:#fbeedd;border-radius:10px;padding:14px 18px;margin:16px 0"><p style="margin:0;${FONT};font-size:15px">${escapeHtml(money)}</p></div>
${credit ? `<p style="margin:0 0 12px">${escapeHtml(credit)}</p>` : ""}
<p style="margin:0 0 12px">${t("Vragen? Antwoord gewoon op deze mail of bel ons op {0}.", escapeHtml(PHONE.label))}</p>${regards(s, lang)}`,
      text: [hi, "", intro, "", money, credit ? `\n${credit}` : "", "", t("Vragen? Antwoord op deze mail of bel {0}.", PHONE.label), "", t("Met vriendelijke groeten,"), s.company].join("\n"),
    };
  });
  return { ...mail, attachments: [logo, ...(opts.credit ? [pdf(`Natuurhout-creditnota-${opts.credit.number}.pdf`, opts.credit.pdf)] : [])] };
}
