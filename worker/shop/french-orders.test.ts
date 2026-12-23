// Orders and requests from the French site: the customer's mails and PDFs hold both languages, Dutch ones only Dutch,
// and every text a customer can meet while ordering has a French one.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { build } from "esbuild";

// These modules use the @/ paths, which Node cannot resolve by itself.
const { outputFiles } = await build({
  stdin: {
    contents: `export * as mail from "./worker/shop/mail"; export * as pdf from "./worker/shop/pdf"; export * as quote from "./src/lib/quote-email";
      export * from "./src/lib/i18n/order-texts"; export { FR_ORDER } from "./src/lib/i18n/fr-order"; export { FR } from "./src/lib/i18n/fr"; export { products } from "./src/lib/catalog"; export * as i18n from "./src/lib/i18n"; export { FR_ROUTES } from "./src/lib/i18n/routes";
      export * as model from "./src/components/calculator/model"; export { calculatorData } from "./src/lib/calculator"; export { validateCustomGate } from "./src/lib/calculator-pricing";`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: "esm",
  platform: "node",
});
const m = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString("base64")}`);
const unknown = (text: string): string[] => m.untranslated(text).match(/\p{Ll}{4,}/gu) ?? [];

const shop = { company: "Beho Comm.V", iban: "BE68539007547034", bic: "GKCCBEBB", accountHolder: "Beho Comm.V", vat: "BE0123456789", email: "info@natuurhout.be", paymentDays: "8" };
const paal = m.products.find((p: { handle: string }) => p.handle === "palen");
const lines = [
  { product: paal.title, label: paal.variants[0].title, qty: 4, unit: 5, vat_rate: 21 },
  { product: "Levering", label: "Levering naar 5000 Namur", qty: 1, unit: 60, vat_rate: 21 },
];
const order = (lang: string | null) => ({
  number: "B-1001", name: "Marie Dupont", company: "", vat_number: "", email: "marie@example.com", phone: "0470 00 00 00", street: "Rue Haute 1", postcode: "5000", city: "Namur",
  delivery: 1, remarks: "", total: 80, ogm: "+++001/0012/00123+++", created_at: "2026-12-22T10:00:00.000Z", confirmed_at: null, paid_at: "2026-12-22T10:05:00.000Z", paid_via: "Kaart", lang,
});
const invoice = (lang?: string) => ({
  date: "2026-12-22T10:05:00.000Z", due: "2026-12-30", seller: shop, customer: { name: "Marie Dupont", company: "", vat: "", email: "", phone: "", street: "Rue Haute 1", postcode: "5000", city: "Namur" },
  order: { number: "B-1001", ogm: "+++001/0012/00123+++", delivery: true }, lines, totals: { net: 66.12, vat: 13.88, total: 80, rates: [{ rate: 21, net: 66.12, vat: 13.88 }] },
  paid: true, paidVia: "Kaart", paidAt: "2026-12-22T10:05:00.000Z", ...(lang ? { lang } : {}),
});

test("mails: French and Dutch for a French order, only Dutch otherwise", () => {
  const mails = (o: object) => [
    m.mail.paymentRequestMail(o, lines, shop, "", ""),
    m.mail.invoiceMail(o, "2026-0001", "factuur", 80, shop, ""),
    m.mail.orderReceivedMail(o, lines, shop, "https://www.natuurhout.be/"),
    m.mail.readyMail(o, lines, shop),
    m.mail.cancelMail(o, shop, { cancelled: true, refund: { kind: "online", amount: 80, method: "Kaart" } }),
  ];
  for (const mail of mails(order("fr"))) {
    const [french, dutch] = mail.text.split("----------");
    assert.match(french, /^Bonjour Marie,[^]*Cordialement,/);
    assert.match(dutch, /Beste Marie,[^]*Met vriendelijke groeten,/);
    assert.match(mail.html, /Bonjour Marie,[^]*Beste Marie,/);
    assert.doesNotMatch(french, /\{\d\}|\b(uw|wij|bestelling|Levering|Kaart)\b/);
  }
  for (const mail of mails(order(null))) assert.doesNotMatch(mail.subject + mail.text + mail.html, /Bonjour|Cordialement|version/);
});

test("PDFs: a French page and a Dutch page with the same number", () => {
  const pages = (pdf: Uint8Array) => Buffer.from(pdf).toString("latin1").match(/\/Type \/Page\b/g)?.length;
  assert.equal(pages(m.pdf.invoicePdf("2026-0001", "factuur", invoice("fr"))), 2);
  assert.equal(pages(m.pdf.invoicePdf("2026-0001", "factuur", invoice())), 1);
  assert.equal(pages(m.pdf.orderPdf(order("fr"), lines, shop)), 2);
  assert.equal(pages(m.pdf.orderPdf(order(null), lines, shop)), 1);
});

test("request from the French site: Dutch with a label for us, both languages for the customer", () => {
  const body = { kind: "vraag", name: "Marie Dupont", email: "marie@example.com", phone: "", delivery: false, text: "Gevraagd: palen\n\ntexte du client", textFr: "Demandé : poteaux\n\ntexte du client", lang: "fr", lines: [] };
  const fr = m.quote.parseQuote(body);
  assert.ok(!("error" in fr), JSON.stringify(fr));
  const q = fr.quote ?? fr;
  const inbox = m.quote.internalMail(q);
  assert.match(inbox.subject, /\[FR\]$/);
  assert.match(inbox.text, /Franstalige klant[^]*Gevraagd: palen/);
  assert.doesNotMatch(inbox.text, /poteaux/);
  assert.match(m.quote.confirmationMail(q).text, /poteaux[^]*Gevraagd: palen/);
  const nl = m.quote.parseQuote({ ...body, lang: "nl" });
  assert.doesNotMatch(m.quote.confirmationMail(nl.quote ?? nl).text, /Bonjour|poteaux/);
});

test("place names stay as they are", () => {
  const { postcodes } = JSON.parse(readFileSync("worker/shop/data/be-postcodes.json", "utf8"));
  const places = Object.values(postcodes as Record<string, { n: string[] }>).flatMap((p) => p.n);
  assert.ok(places.length > 500);
  assert.deepEqual(places.filter((p) => m.frenchText(`Levering naar 2321 ${p}`) !== `Livraison à 2321 ${p}`), []);
});

test("every product and option name on an order line is translated", () => {
  const texts = m.products.flatMap((p: { title: string; variants: { title: string }[] }) => [p.title, ...p.variants.map((v) => v.title)]);
  assert.deepEqual([...new Set(texts as string[])].filter((t) => t !== "Default Title" && unknown(t).length).map((t) => `${t}: ${unknown(t)}`), []);
});

test("the answers of checkout and quote requests are translated", () => {
  const known = { ...m.FR, ...m.FR_ORDER };
  const missing = ["worker/shop/checkout.ts", "worker/shop/delivery.ts", "worker/offerte.ts", "src/lib/quote-email.ts"].flatMap((file) =>
    [...readFileSync(file, "utf8").matchAll(/(?:error|reason): (?:kind === "calculator" \? )?"([A-Z][^"]+)"(?: : "([^"]+)")?/g)].flatMap(([, a, b]) => [a, b]).filter((t) => t && !(t in known) && unknown(t).length),
  );
  assert.deepEqual(missing, []);
  assert.deepEqual(unknown("Nog €20 bijbestellen voor levering naar 5000. Levering op deze afstand kan vanaf €250. Afhalen in Zele kan altijd."), []);
});

test("every line the calculator can make is translated", () => {
  const data = m.calculatorData();
  const texts = new Set<string>();
  const add = (state: object) => {
    const lines = m.model.buildLines(data, state);
    for (const l of lines) [l.group, l.label, m.model.lineDetail(l), l.note ?? ""].forEach((t) => texts.add(t));
    for (const l of m.model.orderLines(lines).cart) [l.product, l.label].forEach((t) => texts.add(t));
  };
  const base = m.model.initialState(data);
  const savers = ["none", "mounted", "loose"];
  for (const f of data.fences) for (const s of f.rolls) add({ ...base, types: ["hekwerk"], fences: [{ ...base.fences[0], handle: f.handle, height: s.height, variantId: s.variantId }] });
  for (const s of data.screens) for (const z of s.sizes) add({ ...base, types: ["vlechtschermen"], screen: { handle: s.handle, variantId: z.variantId, count: 4 } });
  for (const rails of [2, 3]) add({ ...base, types: ["postrail"], postRail: { rails, meters: 20, corners: 2 } });
  for (const p of data.fencePoles) for (const z of p.poles) for (const saver of savers) add({ ...base, types: ["hekwerk"], poles: [{ ...base.poles[0], handle: p.handle, variantId: z.variantId, saver }] });
  for (const g of data.gates)
    for (const size of [null, ...g.sizes])
      for (const saver of savers)
        for (const leaves of [1, 2])
          for (const hinge of ["links", "rechts"])
            for (const pole of [null, ...data.gatePoles.map((p: { handle: string }) => p.handle)])
              add({
                ...base,
                types: ["poorten", "cleftfield"],
                gates: [{ ...m.model.newGate(g.handle), ...(size ? { variantId: size.variantId, height: size.height } : { handle: m.model.CUSTOM_GATE, customWidth: "120", customHeight: "120" }), saver, leaves, hinge, opens: hinge === "links" ? "binnen" : "buiten", poleHandle: pole, black: leaves === 2, hinges: true, groundPins: leaves }],
              });
  const picks = Object.fromEntries(Object.values(data.picks).flatMap((list) => (list as { sizes: { variantId: number }[] }[]).flatMap((p) => p.sizes.map((z) => [z.variantId, 1]))));
  add({ ...base, types: [...m.model.PICK_TYPES, "plantenbakken"], picks, planters: Object.fromEntries(data.planters.flatMap((p: { sizes: { variantId: number }[] }) => p.sizes.map((z) => [z.variantId, 1]))) });
  for (const t of Object.values(m.model.STEP_LABEL)) texts.add(t as string);
  for (const t of Object.values(m.model.contactErrors({ ...base, contact: { ...base.contact, delivery: true } }))) texts.add(t as string);
  for (const type of m.model.PICK_TYPES) texts.add(m.model.pickProblem(data, base, type));
  for (const [w, h] of [[0, 0], [1, 1], [9999, 100], [100, 9999]]) texts.add(m.validateCustomGate(w, h));
  assert.ok(texts.size > 150, String(texts.size));
  assert.deepEqual([...texts].filter((t) => unknown(t).length).map((t) => `${t}: ${unknown(t)}`), []);
});

test("the choices on the free form are translated", () => {
  const choices = [...readFileSync("src/components/quote/FreeQuoteForm.tsx", "utf8").matchAll(/^const [A-Z]+ = \[([^\]]+)\]/gm)].flatMap(([, list]) => [...list.matchAll(/"([^"]+)"/g)].map((x) => x[1]));
  assert.ok(choices.length > 10);
  assert.deepEqual(choices.filter((c) => unknown(c).length || /\b(Kastanje|Robinia|Plaatsing)\b/.test(m.frenchText(c))), []);
});

test("NL / FR goes to the same page and back", () => {
  const { dutchHref, localHref, productHref } = m.i18n;
  assert.equal(dutchHref("/fr/"), "/");
  assert.equal(dutchHref("/fr/onbekend/"), "/");
  assert.equal(localHref("fr", "/shop/kastanje/"), "/fr/produits/");
  assert.equal(dutchHref("/fr/produit/portillon-premium-chataignier/"), "/project/franse-poorten/");
  for (const path of Object.values(m.FR_ROUTES) as string[]) if (!path.includes("#")) assert.equal(localHref("fr", dutchHref(path)), path);
  for (const { handle } of m.products) assert.equal(dutchHref(productHref("fr", handle)), productHref("nl", handle));
});
