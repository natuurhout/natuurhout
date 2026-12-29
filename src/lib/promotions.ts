import type { Collection, Product, ProductVariant } from "@/lib/catalog";

/*
 * Natuurhout's promotions, set on top of the webshop data (Xander, Oct 2026).
 * The copied shop data stays as it is; this file says what is on promotion
 * on the website. Prices themselves always come from the webshop, where
 * orders are paid.
 */

/**
 * Products taken off the website altogether (Xander), with the page their
 * old /shop/ URL now redirects to (next.config.ts lists the same redirects).
 */
export const REMOVED_PRODUCTS: Record<string, string> = {
  // "Hazelaar hekwerk 90cm (7/9cm)", sold in Sale; Oct 2026.
  "kastanje-hekwerk-1-00m-4-5cm-4-20m-lengte": "/project/hazelaarrasterwerk/",
};

/** The shop collection whose page section lists the promotions. */
export const PROMO_COLLECTION = "promos";

/**
 * Sale: older rolls and products with a small flaw, sold cheaply (Xander,
 * Oct 2026). A website-only collection, listed after the promotions on
 * /shop/, on /aanbiedingen-2/ and on the homepage, and nowhere else.
 */
export const SALE_COLLECTION = "sale";

/** Sale products made on the website (src/lib/website-products.ts), not in the webshop. */
const WEBSITE_SALE: Record<string, true> = { "kastanje-hekwerk-120cm-4-5cm-vergrijsd": true, "hazelaar-hekwerk-120cm-3-5cm-sale": true, "kastanje-hekwerk-90cm-3-draden-sale": true, "kastanje-hekwerk-90cm-2-draden-sale": true };

/**
 * Promotions that are over: no strike-through price or percentage any more,
 * and the product moves from the promo collection to its own collection, or
 * to Sale. `null`: in no collection ("Overige producten"). Both are single
 * pieces: listed while in stock, gone from the website once sold out
 * (isSinglePiece in src/lib/catalog.ts).
 */
const ENDED: Record<string, string | null> = {
  "kastanje-hekwerk-100cm-4-5cm": SALE_COLLECTION,
  "kastanje-hekwerk-100cm-7-9cm": SALE_COLLECTION,
  "kastanje-hekwerk-1-50m": null,
  "kastanje-kaderpoort": SALE_COLLECTION,
  "hazelaar-vlechtscherm-80cm-hoog-x-150cm-breed": null,
  // Website product (src/lib/website-products.ts), one roll, Dec 2026.
  "kastanje-hekwerk-120cm-4-5cm-vergrijsd": SALE_COLLECTION,
  "hazelaar-hekwerk-120cm-3-5cm-sale": SALE_COLLECTION,
  "kastanje-hekwerk-90cm-3-draden-sale": SALE_COLLECTION,
  "kastanje-hekwerk-90cm-2-draden-sale": SALE_COLLECTION,
};

type Promotion = {
  handle: string;
  /** Variants (by title) that are on promotion. */
  variants: RegExp;
  /** Card title in the promo section. */
  title: string;
  /** Normal price, shown struck through, when Natuurhout gave one. */
  normalPrice?: string;
};

const CURRENT: Promotion[] = [
  { handle: "kastanje-rasterwerk", variants: /^60cm \//, title: "Kastanje hekwerk 60cm – rollen" },
  { handle: "tuinbakken-hazelaar", variants: /^120cm x 120cm x 60cm$/, title: "Tuinbak hazelaar 120 x 120 x 60 cm", normalPrice: "77.00" },
];

function onPromotion(product: Product, variant: ProductVariant) {
  return CURRENT.find((promo) => promo.handle === product.handle && promo.variants.test(variant.title));
}

/** Applies the promotions to the catalogue's products. */
export function withPromotions(products: Product[]): Product[] {
  return products.map((product) => {
    const ended = product.handle in ENDED;
    if (!ended && !CURRENT.some((promo) => promo.handle === product.handle)) return product;
    return {
      ...product,
      ...(SALE.includes(product.handle) && { sale: true }),
      variants: product.variants.map((variant) => {
        // A Sale product of the website keeps its own "was" price (it never was a webshop promo).
        if (ended) return product.handle in WEBSITE_SALE ? variant : { ...variant, compare_at: null };
        const promo = onPromotion(product, variant);
        if (!promo) return variant;
        return { ...variant, promo: true, compare_at: promo.normalPrice ?? null };
      }),
    };
  });
}

/** The products on sale, in order. */
export const SALE = Object.keys(ENDED).filter((handle) => ENDED[handle] === SALE_COLLECTION);

/** Moves ended promotions out of the promo collection into their own. */
export function withPromotionCollections(shopCollections: Collection[]): Collection[] {
  // Sale goes right after the promotions.
  const collections = shopCollections.flatMap((collection) =>
    collection.handle === PROMO_COLLECTION ? [collection, { handle: SALE_COLLECTION, title: "Sale", products: [] }] : [collection],
  );
  return collections.map((collection) => {
    if (collection.handle === PROMO_COLLECTION) {
      return { ...collection, products: collection.products.filter((handle) => !(handle in ENDED)) };
    }
    const moved = Object.entries(ENDED)
      .filter(([handle, target]) => target === collection.handle && !collection.products.includes(handle))
      .map(([handle]) => handle);
    return moved.length ? { ...collection, products: [...collection.products, ...moved] } : collection;
  });
}

/**
 * The promo section's cards: one per promotion, showing only the variants
 * on promotion (the card links to the full product page).
 */
export function promotionCards(getProduct: (handle: string) => Product | undefined): Product[] {
  return CURRENT.flatMap((promo) => {
    const product = getProduct(promo.handle);
    const variants = product?.variants.filter((variant) => promo.variants.test(variant.title)) ?? [];
    if (!product || !variants.length) return [];
    const prices = variants.map((variant) => parseFloat(variant.price));
    return [{
      ...product,
      title: promo.title,
      variants,
      priceFrom: Math.min(...prices).toFixed(2),
      priceTo: Math.max(...prices).toFixed(2),
      available: variants.some((variant) => variant.available),
      promo: true,
    }];
  });
}
