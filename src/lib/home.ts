import { formatPrice, getProduct, isListed, products, type Product } from "@/lib/catalog";
import { categories } from "@/lib/categories";
import type { Lang } from "@/lib/i18n";
import { SALE } from "@/lib/promotions";

/* What the Dutch and the French homepage share: which products, in which order, at which price. */

/**
 * The roll customers buy most (Xander: 1,20 m or 1 m with narrow spacing),
 * as "1,20 m · latafstand 4,5/5 cm" and its price for one roll. Hekwerk is
 * sold per roll, never per metre.
 */
export function popularRoll(handle: string, titleStart: string, spacing: string, lang: Lang = "nl") {
  const variant = getProduct(handle)?.variants.find((v) => v.title.startsWith(titleStart));
  const m = variant?.title.match(/^(\d+)cm.*\((\d+)m rol\)/);
  if (!variant || !m) return null;
  const height = (Number(m[1]) / 100).toFixed(2).replace(".", ",");
  if (lang === "fr") return { label: `${height} m de haut · écartement ${spacing}`, price: `${formatPrice(variant.price)} par rouleau de ${m[2]} m` };
  return { label: `${height} m hoog · latafstand ${spacing}`, price: `${formatPrice(variant.price)} per rol van ${m[2]} m` };
}

/** Lowest current webshop price of a product ("€175,00"). */
export const priceFrom = (handle: string) => {
  const price = getProduct(handle)?.priceFrom;
  return price ? formatPrice(price) : null;
};

// Category carousel in the order of what matters most to sell.
const CAROUSEL_ORDER = [
  "/project/rasterwerk-kastanjehout/", "/project/robinia-rasterwerk/", "/project/hazelaarrasterwerk/",
  "/project/franse-poorten/", "/project/maatwerk-poorten/", "/project/kastanje-poorten-geschroefd/", "/shop/robinia-poort/",
  "/project/hazelaar-poorten/", "/project/kastanjepalen/", "/project/robinia-palen/", "/shop/vierkant-gezaagde-robinia-palen/",
  "/project/hazelaar-vlechtscherm-hasseltre/", "/project/hazelaarvlechtschermen/", "/project/moestuinbak/",
  "/project/post-rail-2/", "/project/cleft-field-veldpoorten/", "/project/eiken-palen/", "/project/postsaver-voor-palen/",
];
const carouselRank = (href: string) => (CAROUSEL_ORDER.includes(href) ? CAROUSEL_ORDER.indexOf(href) : CAROUSEL_ORDER.length);
// The kaderpoort is a unique Sale item now; it is listed under Sale.
export const carouselTiles = categories
  .filter((tile) => tile.href !== "/project/raamwerkpoort/")
  .sort((a, b) => carouselRank(a.href) - carouselRank(b.href));

// Homepage order is Xander's priority, not the shop's collection order:
// fencing first (kastanje, robinia, hazelaar), then gates, then posts, screens
// and planters, then Post & Rail and mesh, the rest last. Within each rail the same species order holds.
// Handles are verbatim shop data. Anything the shop adds later that is not
// listed here lands in the "meer" rail, so a new product never disappears
// from the homepage; a handle the shop drops is simply skipped.
type HomeSection = { title: string; href: string; handles: string[]; catchAll?: boolean };

const homeSections: HomeSection[] = [
  {
    title: "Hekwerk",
    href: "/shop/#raster",
    handles: [
      "kastanje-rasterwerk",
      "robinia-hekwerk",
      "hazelaar-hekwerk",
    ],
  },
  {
    title: "Poorten",
    href: "/shop/#poorten",
    handles: [
      "kastanje-poorten",
      "kastanje-poort-geschroefd",
      "robinia-poort",
      "hazelaar-poort",
      "cleft-field-poorten",
      "hardhouten-veldpoort",
    ],
  },
  {
    title: "Palen",
    href: "/shop/#palen",
    handles: [
      "palen",
      "kastanje-palen-copy",
      "robinia-palen",
      "vierkant-gezaagde-robinia-palen",
      "halfronde-palen",
      "eiken-palen",
      "kastanje-paal-met-postsaver",
      "paalhouder-met-punt-rond",
    ],
  },
  {
    title: "Vlechtschermen & moestuinbakken",
    href: "/shop/#vlechtschermen",
    handles: [
      "hazelaar-vlechtscherm-hasseltre",
      "hazelaar-scherm-trepanel",
      "tuinbakken-hazelaar",
      "plantenbak-cortenstaal",
    ],
  },
  {
    title: "Post & Rail en schapengaas",
    href: "/shop/#post-rail",
    handles: [
      "post-rail-omheining",
      "schapengaas-nexum-basic",
      "schapengaas-nexum-licht",
      "schapengaas-nexum-zwaar",
      "nexum-x",
      "schapengaas-fx",
      "kippengaas",
    ],
  },
  {
    title: "Sale",
    href: "/aanbiedingen-2/#sale",
    handles: SALE,
  },
  {
    title: "Plaatsingsmateriaal & meer",
    href: "/shop/#plaatsing-materiaal",
    catchAll: true,
    handles: [
      "houtschroeven",
      "snelbeton",
      "hekwerk-draadverbinders",
      "beslag-hang-sluitwerk",
      "grondboor",
      "tuin-voorhamer",
      "lariks-planken-delen",
    ],
  },
];

const listed = new Set(homeSections.flatMap((section) => section.handles));
const unlisted = products.filter((product) => !listed.has(product.handle) && isListed(product));

export const rails = homeSections
  .map((section) => ({
    ...section,
    items: [
      ...section.handles
        .map((handle) => getProduct(handle))
        .filter((product): product is Product => Boolean(product) && isListed(product!)),
      ...(section.catchAll ? unlisted : []),
    ],
  }))
  .filter((section) => section.items.length > 0);

export const HERO_PHOTO = "/fotos/web/kastanje-hekwerk-gazon-bestelwagen.jpg";
