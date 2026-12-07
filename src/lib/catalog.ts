import productsData from "@/data/products.json";
import collectionsData from "@/data/collections.json";
import { PROMO_COLLECTION, promotionCards, REMOVED_PRODUCTS, SALE, withPromotionCollections, withPromotions } from "@/lib/promotions";
import { withPriceUpdates } from "@/lib/price-updates";
import { applyOverrides, hiddenHandles, type CatalogOverrides } from "@/lib/catalog-overrides";
import overridesData from "@/data/catalog-overrides.json";
import { renameDeep } from "@/lib/renames.mjs";
import { REPLACED_SHOP_PHOTOS } from "@/lib/extra-photos";
import { WEBSITE_PRODUCT_COLLECTIONS, WEBSITE_PRODUCTS } from "@/lib/website-products";
import { MERGED_HANDLES, withMerges } from "@/lib/merged-products";
import { withRentals } from "@/lib/rentals";
import { mainPage } from "@/lib/canonical-pages";
import { PRODUCT_COPY } from "@/lib/product-copy";

// Product content (titles, prices, descriptions, images) is copied verbatim
// from natuurhout.shop (Shopify products.json, fetched 2026-08-17) per
// Xander's instruction. The shop itself is never modified. This site replaces
// it (Xander, Oct 2026): links in the descriptions point at the product pages
// here, and orders are sent from the price lists (OrderRequestForm). `shopUrl`
// is kept as shop data only; nothing on the site links to it.

export type ProductVariant = {
  id: number;
  title: string;
  price: string;
  compare_at: string | null;
  available: boolean;
  /** On promotion on the website (src/lib/promotions.ts). */
  promo?: boolean;
};

export type ProductImage = {
  src: string;
  width: number | null;
  height: number | null;
  alt: string;
};

export type Product = {
  handle: string;
  title: string;
  bodyHtml: string;
  options: string[];
  images: ProductImage[];
  variants: ProductVariant[];
  priceFrom: string | null;
  priceTo: string | null;
  available: boolean;
  tags: string[];
  shopUrl: string;
  publishedAt: string | null;
  /** A promo-section card (src/lib/promotions.ts). */
  promo?: boolean;
  /** In the Sale section (src/lib/promotions.ts). */
  sale?: boolean;
};

export type Collection = {
  handle: string;
  title: string;
  products: string[];
};

/** A product's page on this site. */
export const productPage = (product: { handle: string }) => mainPage(product.handle);

// natuurhout.shop links inside the shop copy: a product link opens that
// product's page here, anything else the shop overview.
const SHOP_LINK = /https?:\/\/(?:www\.)?natuurhout\.shop(\/[^"'\s<>]*)?/g;
// Old shop handles still linked from the copy.
const OLD_HANDLES: Record<string, string> = { "kastanje-hekwerk-copy": "robinia-hekwerk", ...MERGED_HANDLES };
const KNOWN_HANDLES = new Set([...(productsData as Product[]), ...WEBSITE_PRODUCTS].map((product) => product.handle));
function localShopLinks(html: string): string {
  return html
    .replace(SHOP_LINK, (_, path: string | undefined) => {
      const linked = /^\/products\/([\w-]+)/.exec(path ?? "")?.[1];
      const handle = linked ? (OLD_HANDLES[linked] ?? linked) : undefined;
      return handle && KNOWN_HANDLES.has(handle) ? mainPage(handle) : "/shop/";
    })
    // Pages on this site open in the same tab.
    .replace(/(href="\/shop\/[^"]*")\s+target="_blank"(\s+rel="noopener")?/g, "$1");
}

// Website promotions (src/lib/promotions.ts) are applied on top of the shop data.
// baseProducts: everything except the backend edits; the Worker applies the live
// edits from D1 on top of these (worker/shop/catalog.ts).
/** Website-only choices, each before the webshop variant `before` names (else at the end). */
function withExtras(variants: ProductVariant[], extras: ProductVariant[], before: Record<number, number>): ProductVariant[] {
  const out = [...variants];
  for (const extra of extras) {
    const at = before[extra.id] === undefined ? -1 : out.findIndex((v) => v.id === before[extra.id]);
    if (at < 0) out.push(extra);
    else out.splice(at, 0, extra);
  }
  return out;
}

export const baseProducts = withPromotions(
  withPriceUpdates(
    // Several webshop products shown as one (src/lib/merged-products.ts), and tools to rent (src/lib/rentals.ts).
    withRentals(withMerges([...renameDeep(productsData as Product[]), ...WEBSITE_PRODUCTS].map((product) => ({
      ...product,
      // Website title, description and photos where Natuurhout replaced the webshop's (src/lib/product-copy.ts).
      title: PRODUCT_COPY[product.handle]?.title ?? product.title,
      options: PRODUCT_COPY[product.handle]?.options ?? product.options,
      variants: withExtras(
        product.variants.map((variant) => ({ ...variant, title: PRODUCT_COPY[product.handle]?.variantTitles?.[variant.id] ?? variant.title })),
        PRODUCT_COPY[product.handle]?.extraVariants ?? [],
        PRODUCT_COPY[product.handle]?.extraBefore ?? {},
      ),
      bodyHtml: localShopLinks(
        (PRODUCT_COPY[product.handle]?.bodyFixes ?? []).reduce(
          (html, [from, to]) => html.split(from).join(to),
          PRODUCT_COPY[product.handle]?.bodyHtml ?? product.bodyHtml,
        ),
      ),
      images: PRODUCT_COPY[product.handle]?.images ?? product.images.map((image) => {
        const file = image.src.split("?")[0].split("/").pop() ?? "";
        const replaced = REPLACED_SHOP_PHOTOS[product.handle]?.[file];
        const alt = PRODUCT_COPY[product.handle]?.imageAlt ?? image.alt;
        return replaced ? { ...image, ...replaced, width: 1600, height: 1600 } : { ...image, alt };
      }),
    })))),
  ),
).filter((product) => !(product.handle in REMOVED_PRODUCTS));
/** Edits from the backend, as last published (src/lib/catalog-overrides.ts). */
const overrides = overridesData as CatalogOverrides;
const HIDDEN = hiddenHandles(overrides);
export const collections = withPromotionCollections(collectionsData as Collection[]).map((collection) => {
  const added = Object.entries(WEBSITE_PRODUCT_COLLECTIONS).filter(([, target]) => target === collection.handle).map(([handle]) => handle);
  // A merged product takes the place of its first part (src/lib/merged-products.ts).
  const handles = [...new Set([...collection.products, ...added].map((handle) => MERGED_HANDLES[handle] ?? handle))];
  return { ...collection, products: handles };
});

/*
 * Single pieces: Sale products and products in no collection ("Overige
 * producten" in the backend). Each is one specific piece, photographed as it
 * is (Xander, 7 December 2026): one in stock unless the backend says otherwise
 * (singlePieceStock in worker/shop/catalog.ts), and once sold out it goes from
 * the website altogether. No page, not in the lists or the sitemap; its old URL
 * redirects to /shop/ (SOLD_OUT_PIECES in worker/index.ts) and checkout refuses it.
 */
const IN_COLLECTION = new Set(collections.flatMap((c) => c.products));
export const isSinglePiece = (handle: string) => SALE.includes(handle) || !IN_COLLECTION.has(handle);
const withEdits = applyOverrides(baseProducts, overrides);
/** Handles of single pieces that are sold out, as last published from the backend. */
export const SOLD_OUT_PIECES = new Set(withEdits.filter((p) => isSinglePiece(p.handle) && !p.available).map((p) => p.handle));
export const products = withEdits.filter((p) => !SOLD_OUT_PIECES.has(p.handle));

export function getProduct(handle: string): Product | undefined {
  return products.find((p) => p.handle === handle);
}

/**
 * Shown in the product lists (shop, homepage, overviews, search)? Not the
 * ones hidden in the backend, and not a sold-out single piece (those have no
 * page either, see SOLD_OUT_PIECES).
 */
export function isListed(product: Product): boolean {
  return !HIDDEN.has(product.handle) && !(isSinglePiece(product.handle) && !product.available);
}

/** The products on sale: older rolls and products with a small flaw. */
export function saleProducts(): Product[] {
  return SALE.map((handle) => getProduct(handle)).filter((p): p is Product => Boolean(p) && isListed(p!));
}

/** The current promotions, one card each (Promo's section and /aanbiedingen-2/). */
export function promotions(): Product[] {
  return promotionCards(getProduct);
}

export function collectionProducts(col: Collection): Product[] {
  if (col.handle === PROMO_COLLECTION) return promotions();
  return col.products
    .map((h) => getProduct(h))
    .filter((p): p is Product => Boolean(p) && isListed(p!));
}

/** Products not in any collection (rendered under "Overige producten"). */
export function uncollectedProducts(): Product[] {
  const inCollections = new Set(collections.flatMap((c) => c.products));
  return products.filter((p) => !inCollections.has(p.handle) && isListed(p));
}

/** First product image of a collection — used as its mega-menu thumbnail. */
export function collectionImage(col: Collection): ProductImage | undefined {
  for (const handle of col.products) {
    const img = getProduct(handle)?.images[0];
    if (img) return img;
  }
  return undefined;
}

/** Related products: same collection first, then same tag. */
export function relatedProducts(product: Product, limit = 4): Product[] {
  const out: Product[] = [];
  const seen = new Set([product.handle]);
  for (const col of collections) {
    if (!col.products.includes(product.handle)) continue;
    for (const p of collectionProducts(col)) {
      if (!seen.has(p.handle) && out.length < limit) {
        out.push(p);
        seen.add(p.handle);
      }
    }
  }
  if (out.length < limit) {
    for (const p of products) {
      if (seen.has(p.handle) || out.length >= limit) continue;
      if (p.tags.some((t) => product.tags.includes(t))) {
        out.push(p);
        seen.add(p.handle);
      }
    }
  }
  return out;
}

/**
 * Shopify keeps `compare_at` even when it no longer undercuts the price, so a
 * value only counts as a discount when it is genuinely higher than what the
 * customer pays. Returns the "was" price, or null when there is no sale.
 */
export function compareAtPrice(variant: ProductVariant): number | null {
  if (!variant.compare_at) return null;
  const was = parseFloat(variant.compare_at);
  const now = parseFloat(variant.price);
  if (!Number.isFinite(was) || !Number.isFinite(now)) return null;
  return was > now ? was : null;
}

/** Whole-percent saving on a variant, or null when it is not discounted. */
export function discountPercent(variant: ProductVariant): number | null {
  const was = compareAtPrice(variant);
  if (was === null) return null;
  return Math.round((1 - parseFloat(variant.price) / was) * 100);
}

/** Best saving across a product's variants — drives the listing badge. */
export function productDiscountPercent(product: Product): number | null {
  const percentages = product.variants
    .map(discountPercent)
    .filter((n): n is number => n !== null);
  return percentages.length ? Math.max(...percentages) : null;
}

/**
 * Lowest price per running metre of a fence roll ("100cm / … (10m rol)"),
 * optionally at one height in cm. Promo variants are left out by default.
 */
export function pricePerMeterFrom(handle: string, height?: number, withPromo = false): string | null {
  const prices = (getProduct(handle)?.variants ?? []).flatMap((variant) => {
    const m = variant.title.match(/^(\d+)cm\s*\/.*\((\d+)m rol\)/);
    if (!m || (height !== undefined && Number(m[1]) !== height) || (!withPromo && variant.promo)) return [];
    return [parseFloat(variant.price) / Number(m[2])];
  });
  return prices.length ? formatPrice(Math.min(...prices)) : null;
}

export function formatPrice(p: string | number): string {
  const n = typeof p === "number" ? p : parseFloat(p);
  return `€${n.toFixed(2).replace(".", ",")}`;
}

const ROLL = /\s*\((\d+(?:[.,]\d+)?)\s*m\s*rol\)\s*/i;

/** "4.5/5cm (5m rol)" → { text: "4.5/5cm", roll: 5 }: the roll length of a fence variant. */
export function splitRoll(value: string): { text: string; roll: number | null } {
  const match = ROLL.exec(value);
  return {
    text: value.replace(ROLL, " ").trim(),
    roll: match ? parseFloat(match[1].replace(",", ".")) : null,
  };
}
