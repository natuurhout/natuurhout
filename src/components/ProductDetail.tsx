import type { ReactNode } from "react";
import { Handshake, Mail, Phone, Truck, Users, Warehouse } from "lucide-react";
import PriceList from "@/components/PriceList";
import ProductGallery, { type GalleryImage } from "@/components/ProductGallery";
import { discountPercent, type Product } from "@/lib/catalog";
import { EMAIL, PHONE } from "@/lib/contact";
import { SHOP_EXTRA_PHOTOS } from "@/lib/extra-photos";
import { productTitle, translator, type Lang } from "@/lib/i18n";
import { FR_PRODUCT_TEXTS } from "@/lib/i18n/product-texts";
import { productLead } from "@/lib/seo";

/*
 * Product page top, price-list style: a small photo on the side and the full
 * price list straight away. Used by the shop pages (/shop/…) and by the
 * WordPress product pages (/project/…), which pass their own heading, lead,
 * photos and — when a product is not sold in the webshop — their own prices.
 */

// Why buy here: the same strengths as the top bar, for every product.
const assurances = [
  { icon: Users, label: "Familiebedrijf · 15 jaar ervaring" },
  { icon: Warehouse, label: "Op voorraad: binnen de week geleverd" },
  { icon: Truck, label: "Eigen levering in heel België" },
  { icon: Handshake, label: "Afhalen in Zele, wij helpen inladen" },
] as const;

function Assurances({ className, lang }: { className: string; lang: Lang }) {
  const t = translator(lang);
  // French-speaking customers: preferably by mail (Xander, Dec 2026).
  const advice = lang === "fr" ? { icon: Mail, ...EMAIL } : { icon: Phone, ...PHONE };
  return (
    <div className={className}>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/50">{t("Waarom Natuurhout")}</p>
      <ul className="mt-3 grid gap-2.5 max-md:grid-cols-2 max-md:gap-x-4">
        {assurances.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-start gap-2.5">
            <Icon aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            {t(label)}
          </li>
        ))}
      </ul>
      <a
        href={advice.href}
        className="mt-3.5 flex items-center gap-2.5 border-t border-line pt-3 font-medium text-accent-deep hover:text-ink"
      >
        <advice.icon aria-hidden className="h-4 w-4 shrink-0" />
        <span>
          {t("Advies nodig?")} <span className="whitespace-nowrap">{advice.label}</span>
        </span>
      </a>
    </div>
  );
}

export function ProductHero({
  heading,
  lead,
  images,
  products,
  children,
  intro,
  fullLead = false,
  lang = "nl",
}: {
  heading: string;
  lead: string;
  images: GalleryImage[];
  products: Product[];
  /** Shown right under the intro, above the price list (e.g. the price per metre). */
  intro?: ReactNode;
  /** Show the whole intro (a summary written to be read on its own), not three lines. */
  fullLead?: boolean;
  lang?: Lang;
  /** Shown under the price list, or instead of it when there are no shop products. */
  children?: ReactNode;
}) {
  const t = translator(lang);
  const bestSaving = Math.max(
    0,
    ...products.flatMap((p) => p.variants.map((v) => discountPercent(v) ?? 0)),
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:items-start lg:gap-10">
      <div className="md:sticky md:top-24">
        <ProductGallery images={images} badge={bestSaving > 0 ? `${t("Tot")} −${bestSaving}%` : undefined} />
        <Assurances lang={lang} className="mt-5 hidden rounded-card border border-line bg-white p-4 text-sm text-ink/75 md:block" />
      </div>

      <div className="min-w-0">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{heading}</h1>
        {lead && <p className={`mt-3 max-w-2xl leading-7 text-ink/75 ${fullLead ? "" : "line-clamp-3"}`}>{lead}</p>}
        {intro}
        <a href="#productinfo" className="mt-1 inline-flex text-sm font-medium text-accent hover:text-accent-deep">
          {`${t("Lees meer over dit product")} ↓`}
        </a>

        <div className="mt-6 space-y-4">
          {products.length > 0 && <PriceList products={products} />}
          {children}
        </div>

        <Assurances lang={lang} className="mt-5 rounded-card border border-line bg-white p-4 text-sm text-ink/75 md:hidden" />
      </div>
    </div>
  );
}

export default function ProductDetail({ product, lang = "nl" }: { product: Product; lang?: Lang }) {
  const title = productTitle(lang, product);
  const alt = (dutch: string) => (lang === "fr" ? title : dutch);
  return (
    <ProductHero
      lang={lang}
      heading={title}
      lead={(lang === "fr" && FR_PRODUCT_TEXTS[product.handle]?.lead) || productLead(product)}
      images={[
        ...(SHOP_EXTRA_PHOTOS[product.handle] ?? []).map((image) => ({ src: image.src, alt: alt(image.alt) })),
        ...product.images.map((image) => ({ src: image.src, alt: alt(image.alt) })),
      ]}
      products={[product]}
    />
  );
}
