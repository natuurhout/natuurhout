/*
 * Quote requests (afsluitingscalculator, the free form on /offerte-aanvragen/
 * and "op bestelling" orders from the price lists), delivered to Natuurhout's
 * inbox through Cloudflare Email Sending (the EMAIL binding in wrangler.jsonc,
 * no API key). The customer's address is the Reply-To, so answering the mail
 * in the inbox answers the customer. Once that is sent, the customer gets a
 * confirmation with an overview of the request, whose Reply-To is
 * Natuurhout's inbox.
 *
 * Every valid request is also saved in the CRM (worker/crm/, D1 binding DB),
 * best effort: a database problem is logged and never costs the e-mail.
 * An order (kind "bestelling") becomes an order in the webshop backend
 * (worker/shop/place.ts), priced again with the live catalogue; the e-mails
 * then show those prices.
 *
 * Served by the Cloudflare Worker (worker/index.ts) at /api/offerte/.
 * Env (Worker vars, optional):
 *   QUOTE_TO    default info@natuurhout.be (comma separated)
 *   QUOTE_FROM  default "Natuurhout offerte <offerte@natuurhout.be>"
 *
 * Sending only works once natuurhout.be is onboarded to Email Sending
 * (`npx wrangler email sending enable natuurhout.be`, needs an active zone,
 * so after the Combell nameserver switch). Until then the binding rejects the
 * sender, this route answers 503 and the page falls back to opening the
 * customer's mail program.
 */

import { confirmationMail, deliveryText, internalMail, parsePhotos, parseQuote, postcodeDeliveryText, type Mail } from "../src/lib/quote-email";
import { deliveryByPostcode, estimateDelivery } from "./shop/checkout";
import { saveSubmission, setMailStatus, type MailStatus } from "./crm/store";
import { placeWebsiteOrder, setOrderMailStatus } from "./shop/place";
import { binaryAttachments } from "./mail-attachments";

export interface OfferteEnv {
  EMAIL: SendEmail;
  /** CRM database (beheer.natuurhout.be). Optional: without it the mail flow works as before. */
  DB?: D1Database;
  QUOTE_TO?: string;
  QUOTE_FROM?: string;
}

const DEFAULT_FROM = "Natuurhout offerte <offerte@natuurhout.be>";
const MIN_FILL_MS = 3_000;

// Best effort per Worker isolate: enough to blunt a script hammering the form.
const recent = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const window = recent.get(ip)?.filter((t) => now - t < 10 * 60_000) ?? [];
  window.push(now);
  recent.set(ip, window);
  return window.length > 5;
}

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** "Name <addr>" or a bare address, as the binding wants it. */
function address(value: string): string | EmailAddress {
  const m = value.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  return m ? { name: m[1].replace(/^"|"$/g, ""), email: m[2] } : value.trim();
}

/** Setup gaps (domain not onboarded, sender not allowed) rather than a lost quote. */
const NOT_CONFIGURED = new Set(["E_SENDER_NOT_VERIFIED", "E_SENDER_DOMAIN_NOT_AVAILABLE", "E_ACCOUNT_SUSPENDED"]);
const code = (error: unknown) => (error as { code?: string } | null)?.code ?? "";

export async function POST(request: Request, env: OfferteEnv) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Ongeldige aanvraag." }, { status: 400 });
  }

  // Honeypot and fill time: bots fill every field and submit instantly.
  // Pretend success so they learn nothing.
  if (str(body.website, 200) || Number(body.elapsedMs) < MIN_FILL_MS) {
    return Response.json({ ok: true });
  }

  const quote = parseQuote(body);
  if ("error" in quote) {
    return Response.json({ error: quote.error }, { status: 400 });
  }

  const ip =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  if (rateLimited(ip)) {
    return Response.json({ error: "Te veel aanvragen kort na elkaar. Probeer het later opnieuw." }, { status: 429 });
  }

  const photos = quote.kind === "vraag" ? parsePhotos(body) : [];

  // A calculator quote with delivery: price it like the page did for the
  // customer, so the inbox, the confirmation and the CRM show it. Best effort.
  if (env.DB && quote.kind === "calculator" && quote.delivery) {
    try {
      const items = quote.lines.filter((l) => l.id !== undefined && l.unit !== null).map((l) => ({ id: l.id!, qty: l.qty }));
      quote.deliveryEstimate = await estimateDelivery(env.DB, items, quote.postcode, quote.city);
      if (quote.deliveryEstimate) quote.text = `${quote.text}\n\n${deliveryText(quote.deliveryEstimate)}`;
    } catch (error) {
      console.error("Delivery estimate for quote failed", error);
    }
  }

  // Delivery asked but nothing priced (the offerte page, a question): what delivery to
  // this postcode costs, for the inbox and the CRM only. Best effort.
  if (env.DB && quote.kind !== "bestelling" && quote.delivery && !quote.deliveryEstimate) {
    try {
      quote.deliveryByPostcode = await deliveryByPostcode(env.DB, quote.postcode, quote.city);
    } catch (error) {
      console.error("Delivery by postcode for quote failed", error);
    }
  }

  // Into the CRM first, so the request is on record whatever the mail does.
  let requestId: number | null = null;
  let orderId: number | null = null;
  if (env.DB) {
    try {
      if (quote.kind === "bestelling") {
        const placed = await placeWebsiteOrder(env.DB, quote);
        orderId = placed.order.id;
        quote.lines = placed.lines;
        quote.total = placed.order.total;
        quote.text = `Bestelling ${placed.order.number}\n\n${quote.text}`;
      } else {
        // The CRM keeps the postcode delivery price too (the customer's own mail does not get it).
        const forCrm = quote.deliveryByPostcode && !quote.deliveryEstimate ? { ...quote, text: `${quote.text}\n\n${postcodeDeliveryText(quote.deliveryByPostcode)}` } : quote;
        requestId = await saveSubmission(env.DB, forCrm, photos.length);
      }
    } catch (error) {
      console.error("CRM: request not saved", error);
    }
  }
  const mailStatus = async (status: MailStatus) => {
    if (!env.DB) return;
    try {
      if (orderId !== null) await setOrderMailStatus(env.DB, orderId, status);
      else if (requestId !== null) await setMailStatus(env.DB, requestId, status);
    } catch (error) {
      console.error("CRM: mail status not saved", error);
    }
  };

  if (!env.EMAIL) {
    await mailStatus("niet-ingesteld");
    return Response.json({ error: "not-configured" }, { status: 503 });
  }

  const inbox = (env.QUOTE_TO || "info@natuurhout.be").split(",").map((s) => s.trim()).filter(Boolean);
  const from = address(env.QUOTE_FROM || DEFAULT_FROM);

  const send = (to: string[], replyTo: string, mail: Mail) =>
    env.EMAIL.send({
      from,
      to,
      replyTo,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
      attachments: binaryAttachments(mail.attachments),
    });

  // 1. The request itself, to Natuurhout. This one must not be lost.
  try {
    // Photos of the situation go to Natuurhout only, never back to the customer.
    await send(inbox, quote.email, internalMail(quote, photos));
  } catch (error) {
    if (NOT_CONFIGURED.has(code(error))) {
      console.warn("Email Sending not set up for the sender domain:", code(error), (error as Error).message);
      await mailStatus("niet-ingesteld");
      return Response.json({ error: "not-configured" }, { status: 503 });
    }
    console.error("Email Sending rejected the quote request", code(error), error);
    await mailStatus("mislukt");
    return Response.json({ error: "send-failed" }, { status: 502 });
  }
  await mailStatus("verstuurd");

  // 2. Confirmation to the customer. Best effort: the request already arrived,
  // so a failure here is logged, never shown as a failed request.
  let confirmed = false;
  try {
    await send([quote.email], inbox[0], confirmationMail(quote));
    confirmed = true;
  } catch (error) {
    console.error("Confirmation not sent", code(error), error);
  }

  return Response.json({ ok: true, confirmed });
}
