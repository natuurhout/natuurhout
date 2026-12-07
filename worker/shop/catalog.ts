/*
 * The live catalogue: the site's catalogue as built (baseProducts, without
 * the published backend edits) plus the current edits and stock from D1.
 * Checkout prices orders with this, so a price changed in the backend counts
 * at once, even before the static site has been rebuilt.
 */

import { baseProducts, collections, getProduct, type Product, type ProductVariant } from "../../src/lib/catalog";
import { applyOverrides, type CatalogOverrides } from "../../src/lib/catalog-overrides";
import { fittedPostsavers } from "../../src/lib/fitted-postsavers";
import { MAATWERK_POORT } from "../../src/lib/order-only-products";
import { oakWithPostsaver } from "../../src/lib/price-updates";
import { SALE, SALE_COLLECTION } from "../../src/lib/promotions";
import { ensureSchema } from "../crm/schema";

export type VariantRow = {
  variant_id: number;
  handle: string;
  title: string | null;
  price: number | null;
  compare_at: number | null;
  available: number | null;
  stock: number | null;
  low_stock: number | null;
  sku: string;
  updated_at: string;
};
export type ProductRow = { handle: string; title: string | null; hidden: number; updated_at: string };

export type LiveVariant = ProductVariant & {
  /** null: stock is not counted for this variant. */
  stock: number | null;
  lowStock: number | null;
  sku: string;
  base: ProductVariant;
};
export type LiveProduct = Omit<Product, "variants"> & { variants: LiveVariant[]; hidden: boolean; base: Product };

/** "Default Title" (a product without options) reads as the product itself. */
export const variantLabel = (product: { title: string }, variant: { title: string }) =>
  variant.title === "Default Title" ? product.title : variant.title;

/** Overrides as the site applies them: stock counted → available follows the stock. */
export function toOverrides(variants: VariantRow[], products: ProductRow[]): CatalogOverrides {
  const out: CatalogOverrides = { products: {}, variants: {} };
  for (const p of products) {
    if (p.title || p.hidden) out.products[p.handle] = { ...(p.title ? { title: p.title } : {}), ...(p.hidden ? { hidden: true } : {}) };
  }
  for (const v of variants) {
    const o: CatalogOverrides["variants"][string] = {};
    if (v.title) o.title = v.title;
    if (v.price !== null) o.price = v.price;
    if (v.compare_at !== null) o.compare_at = v.compare_at > 0 ? v.compare_at : null;
    if (v.stock !== null) o.available = v.stock > 0;
    else if (v.available !== null) o.available = v.available === 1;
    if (Object.keys(o).length) out.variants[String(v.variant_id)] = o;
  }
  // A linked variant is in stock exactly when its source is (stockSource).
  for (const [linked, source] of STOCK_LINKS) {
    const available = out.variants[String(source)]?.available ?? BASE_AVAILABLE.get(source);
    if (available === undefined) continue;
    const own = out.variants[String(linked)];
    if (own?.available === available || (!own && BASE_AVAILABLE.get(linked) === available)) continue;
    out.variants[String(linked)] = { ...own, available };
  }
  return out;
}

/*
 * Kastanje palen met postsaver are the kastanje palen with a postsaver fitted
 * by Natuurhout: they share the palen's stock (Xander, 7 December 2026). Each
 * "D / L" variant of kastanje-palen-copy follows the "L / D" variant of palen:
 * same availability and counted stock, and an order takes the paal off the
 * palen's stock.
 */
function stockLinks(): Map<number, number> {
  const palen = baseProducts.find((p) => p.handle === "palen");
  const savers = baseProducts.find((p) => p.handle === "kastanje-palen-copy");
  const links = new Map<number, number>();
  if (!palen || !savers) return links;
  const byTitle = new Map(palen.variants.map((v) => [v.title.replace(/\s+/g, ""), v.id]));
  for (const v of savers.variants) {
    const [diameter, length] = v.title.split("/").map((part) => part.trim());
    const source = byTitle.get(`${length}/${diameter}`.replace(/\s+/g, ""));
    if (source) links.set(v.id, source);
  }
  return links;
}
export const STOCK_LINKS = stockLinks();
const BASE_AVAILABLE = new Map(baseProducts.flatMap((p) => p.variants.map((v) => [v.id, v.available] as const)));

/** The variant whose counted stock a variant uses (itself unless linked). */
export const stockSource = (variantId: number) => STOCK_LINKS.get(variantId) ?? variantId;

/*
 * Orderable without a /shop/ page (src/lib/order-only-products.ts): the
 * maatwerkpoort, eiken palen met postsaver and fitted postsavers. Built once.
 */
let orderOnly: Product[] | null = null;
function orderOnlyProducts(): Product[] {
  if (!orderOnly) {
    const oak = getProduct("eiken-palen");
    orderOnly = [MAATWERK_POORT, oak ? oakWithPostsaver(oak) : null, fittedPostsavers()].filter((p): p is Product => Boolean(p));
  }
  return orderOnly;
}

export async function loadCatalog(db: D1Database): Promise<{ products: LiveProduct[]; overrides: CatalogOverrides; byId: Map<number, { product: LiveProduct; variant: LiveVariant }> }> {
  await ensureSchema(db);
  const [variants, productRows] = await db.batch([
    db.prepare("SELECT * FROM variant_overrides"),
    db.prepare("SELECT * FROM product_overrides"),
  ]);
  const vRows = variants.results as VariantRow[];
  const pRows = productRows.results as ProductRow[];
  const overrides = toOverrides(vRows, pRows);
  const all = [...baseProducts, ...orderOnlyProducts()];
  const applied = applyOverrides(all, overrides);
  const vMap = new Map(vRows.map((v) => [v.variant_id, v]));
  const pMap = new Map(pRows.map((p) => [p.handle, p]));
  const byId = new Map<number, { product: LiveProduct; variant: LiveVariant }>();
  const products = applied.map((product, i): LiveProduct => {
    const base = all[i];
    const live: LiveProduct = {
      ...product,
      hidden: pMap.get(product.handle)?.hidden === 1,
      base,
      variants: product.variants.map((variant, j) => {
        const row = vMap.get(variant.id);
        const source = vMap.get(stockSource(variant.id));
        return { ...variant, stock: source?.stock ?? null, lowStock: source?.low_stock ?? null, sku: row?.sku ?? "", base: base.variants[j] };
      }),
    };
    for (const variant of live.variants) byId.set(variant.id, { product: live, variant });
    return live;
  });
  return { products, overrides, byId };
}

/** Collection title per product handle (first collection it is in), for reports. */
export function productGroups(): Map<string, string> {
  const out = new Map<string, string>();
  for (const c of collections) for (const h of c.products) if (!out.has(h)) out.set(h, c.title);
  return out;
}

/*
 * Sale products and the products in no collection ("Overige producten" in the
 * backend) are single pieces: one in stock unless Natuurhout says otherwise
 * (Xander, 7 December 2026). A variant gets a counted stock of 1 when it has
 * never had a stock move, is not counted and was not set to "op bestelling" in
 * the backend. The first move ("telling gestart") means it is never done twice,
 * so a later count, sale or edit always stands. Run by the 5-minute cron.
 */
export async function singlePieceStock(db: D1Database): Promise<number> {
  await ensureSchema(db);
  const inCollection = new Set(collections.filter((c) => c.handle !== SALE_COLLECTION).flatMap((c) => c.products));
  const single = baseProducts.filter((p) => SALE.includes(p.handle) || !inCollection.has(p.handle));
  if (!single.length) return 0;
  const [rows, moved] = await db.batch([
    db.prepare("SELECT variant_id, available, stock FROM variant_overrides"),
    db.prepare("SELECT DISTINCT variant_id FROM stock_moves"),
  ]);
  const vMap = new Map((rows.results as { variant_id: number; available: number | null; stock: number | null }[]).map((r) => [r.variant_id, r]));
  const hasMoves = new Set((moved.results as { variant_id: number }[]).map((r) => r.variant_id));
  const at = new Date().toISOString();
  const author = "standaard: 1 stuk";
  const writes = single.flatMap((product) =>
    product.variants
      .filter((v) => !hasMoves.has(v.id) && vMap.get(v.id)?.stock == null && vMap.get(v.id)?.available !== 0)
      .flatMap((v) => [
        db.prepare("INSERT INTO stock_moves (variant_id, delta, reason, author, created_at) VALUES (?, 1, 'telling gestart', ?, ?)").bind(v.id, author, at),
        db
          .prepare(
            `INSERT INTO variant_overrides (variant_id, handle, stock, updated_by, updated_at) VALUES (?, ?, 1, ?, ?)
             ON CONFLICT (variant_id) DO UPDATE SET available = NULL, stock = 1, updated_by = excluded.updated_by, updated_at = excluded.updated_at`,
          )
          .bind(v.id, product.handle, author, at),
      ]),
  );
  if (!writes.length) return 0;
  await db.batch(writes);
  await touchCatalog(db, at);
  return writes.length / 2;
}

/** Marks the catalogue as changed (the site picks it up on the next rebuild). */
export async function touchCatalog(db: D1Database, at: string) {
  await db.prepare("INSERT INTO catalog_publish (id, changed_at) VALUES (1, ?) ON CONFLICT (id) DO UPDATE SET changed_at = excluded.changed_at").bind(at).run();
}
