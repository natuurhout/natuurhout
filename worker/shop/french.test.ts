// The French site (src/lib/i18n): nothing in the menu or the notices is left in Dutch, and every French address has a page.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { SKETCH_LABELS, TIPS_FR, tipHref } from "../../src/lib/artikels/fr.ts";
import { HEKWERK_PLAATSEN } from "../../src/lib/artikels/kastanje-hekwerk-plaatsen.ts";
import { FR } from "../../src/lib/i18n/fr.ts";
import { FR_PRODUCT_TEXTS } from "../../src/lib/i18n/product-texts.ts";
import { FR_PRODUCTS } from "../../src/lib/i18n/products.ts";
import { FR_ROUTES } from "../../src/lib/i18n/routes.ts";
import { bulkNote, orderTerm } from "../../src/lib/made-to-order.ts";
import { pageLinks, productMenu } from "../../src/lib/navigation.ts";
import { HOLIDAY_NOTICE, HOURS_TEXT, openingStatus } from "../../src/lib/opening-hours.ts";
import { backorderNote } from "../../src/lib/order-limits.ts";

test("menu and holiday strip are translated", () => {
  const texts = [
    ...productMenu.flatMap((g) => [g.title, g.menuTitle ?? g.title, ...g.links.map((l) => l.label)]),
    ...pageLinks.map((l) => l.label),
    HOLIDAY_NOTICE.title,
    HOLIDAY_NOTICE.short,
    HOLIDAY_NOTICE.wish,
    ...HOLIDAY_NOTICE.rows.flatMap((row) => [row.days, row.hours]),
    ...HOURS_TEXT.map((row) => row.days),
  ];
  assert.deepEqual(texts.filter((text) => !(text in FR) && !/^\d\d:/.test(text)), []);
});

test("every French address has a page", () => {
  const listed = new Set([...Object.values(FR_PRODUCTS).map((p) => `/fr/produit/${p.slug}/`), ...TIPS_FR.map(tipHref)]);
  for (const path of Object.values(FR_ROUTES).map((route) => route.split("#")[0])) {
    if (listed.has(path)) continue;
    assert.match(path, /^\/fr\/(.+\/)?$/);
    assert.ok(existsSync(`src/app${path}page.tsx`), path);
  }
});

test("the French tips are linked from their Dutch address and their drawings are translated", () => {
  for (const tip of TIPS_FR) {
    assert.equal(FR_ROUTES[tip.nl], tipHref(tip));
    assert.ok(existsSync(`public${tip.image.src}`), tip.image.src);
    for (const photo of tip.photos ?? []) assert.ok(existsSync(`public${photo.src}`), photo.src);
  }
  const labels = [...HEKWERK_PLAATSEN.matchAll(/aria-label="([^"]*)"|>([^<>]+)<\/text>/g)].map((m) => m[1] ?? m[2]);
  assert.deepEqual(labels.filter((label) => !/^\d$/.test(label) && !(label in SKETCH_LABELS)), []);
  assert.equal(TIPS_FR[0].html.match(/\[\[\d\]\]/g)?.length, HEKWERK_PLAATSEN.match(/<svg/g)?.length);
});

test("every product has a French name, address and text, and its choices are translated", () => {
  const read = (file: string) => JSON.parse(readFileSync(`src/data/${file}.json`, "utf8"));
  // Removed or merged into another product (promotions.ts, merged-products.ts).
  const gone = ["kastanje-hekwerk-1-00m-4-5cm-4-20m-lengte", "grondboor-kopie"];
  const shop: { handle: string; options: string[]; variants: { title: string }[] }[] = read("products").filter((p: { handle: string }) => !gone.includes(p.handle));
  const handles = [...shop.map((p) => p.handle), ...productMenu.flatMap((g) => g.products), "kastanje-kaderpoort-geschroefd", "kastanje-kaderpoort-premium"];
  assert.deepEqual(handles.filter((handle) => !(handle in FR_PRODUCTS) || !(handle in FR_PRODUCT_TEXTS)), []);

  const slugs = Object.entries(FR_PRODUCTS).filter(([handle]) => handle in FR_PRODUCT_TEXTS).map(([, p]) => p.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const slug of slugs) assert.match(slug, /^[a-z0-9-]+$/);

  // Sizes need no translation; the tarières' choices are renamed in merged-products.ts.
  const size = (text: string) => /^[\d\s.,/x×ø()-]*$/.test(text.replace(/rol|cm|mm|kg|m/g, ""));
  const words = shop.flatMap((p) => [...p.options, ...p.variants.flatMap((v) => v.title.split(" / "))]).filter((text) => text !== "Default Title" && !size(text));
  assert.deepEqual([...new Set(words)].filter((text) => !(text in FR)), []);

  // A category of the shop page, by its Dutch name.
  assert.deepEqual(read("collections").map((c: { title: string }) => c.title).filter((title: string) => title !== "Rasterwerk" && !(title in FR)), []);
});

test("what the price list says about a product out of stock is translated", () => {
  const terms = [...Object.keys(FR_PRODUCTS), "maatwerk-poort"].map((handle) => orderTerm(handle));
  const texts = [...new Set(terms.flatMap((term) => [term.badge, term.note, term.short, term.later]))].filter((text) => text !== undefined);
  assert.deepEqual(texts.filter((text) => !(text in FR)), []);
  assert.match(bulkNote("kastanje-poort-geschroefd", 11, "fr")!, /^Plus de 10 portillons/);
  assert.match(backorderNote(3, 5, undefined, "fr")!, /^Encore 3 en stock\. Le reste \(2\)/);
  assert.match(backorderNote(3, 5)!, /^Nog 3 op voorraad\. De overige 2/);
});

test("opening status in both languages", () => {
  const open = new Date("2026-12-22T10:00:00+01:00");
  assert.equal(openingStatus(open).text, "Nu open tot 18:00");
  assert.equal(openingStatus(open, "fr").text, "Ouvert jusqu’à 18:00");
  const christmas = new Date("2026-12-24T13:00:00+01:00");
  assert.equal(openingStatus(christmas).text, "Gesloten · maandag 28 december open om 09:00");
  assert.equal(openingStatus(christmas, "fr").text, "Fermé · ouvre lundi 28 décembre à 09:00");
});
