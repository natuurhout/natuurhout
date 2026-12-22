import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import ProductDetail from "@/components/ProductDetail";
import { BoughtTogether, ProductInfo, productInfoTabs } from "@/components/ProductInfo";
import { products, type Product } from "@/lib/catalog";
import { localHref, productHref, productTitle, translate } from "@/lib/i18n";
import { FR_PRODUCT_TEXTS } from "@/lib/i18n/product-texts";
import { boughtTogether, includedIn, pairedWith, productFacts, productSections } from "@/lib/product-info";
import { breadcrumbStructuredData, productDescription, productNode } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

/*
 * French product page: the price list, prices and stock of the Dutch
 * catalogue with the French texts of src/lib/i18n/product-texts.ts. A product
 * without a French text shows its Dutch description.
 */
export const dynamicParams = false;

const slugOf = (handle: string) => productHref("fr", handle).split("/")[3];

export function generateStaticParams() {
  return products.map((product) => ({ slug: slugOf(product.handle) }));
}

type Props = { params: Promise<{ slug: string }> };

const find = async ({ params }: Props) => {
  const { slug } = await params;
  return products.find((product) => slugOf(product.handle) === slug);
};

const clip = (text: string) => (text.length <= 155 ? text : `${text.slice(0, text.lastIndexOf(" ", 153))}…`);

/** The product as shown in French, for the metadata and the structured data. */
const inFrench = (product: Product): Product => ({
  ...product,
  title: productTitle("fr", product),
  bodyHtml: FR_PRODUCT_TEXTS[product.handle]?.lead ?? product.bodyHtml,
  tags: ["Produits de jardin"],
  variants: product.variants.map((variant) => ({
    ...variant,
    title: variant.title.split(" / ").map((part) => translate("fr", part)).join(" / ").replace(" rol)", " rouleau)"),
  })),
});

export async function generateMetadata(props: Props): Promise<Metadata> {
  const product = await find(props);
  if (!product) return {};
  const title = `${productTitle("fr", product)} | Natuurhout`;
  const lead = FR_PRODUCT_TEXTS[product.handle]?.lead;
  const description = lead ? clip(lead) : productDescription(product);
  const url = siteUrl + productHref("fr", product.handle);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, locale: "fr_BE", images: product.images[0] ? [product.images[0].src] : [] },
  };
}

/** The links in the French texts carry the Dutch address. */
const withFrenchLinks = (html = "") => html.replace(/href="(\/[^"]*)"/g, (_, href: string) => `href="${localHref("fr", href)}"`);

const fenceKinds = /hekwerk|rasterwerk|poort|palen|paal|postsaver|gaas|post-rail/;

export default async function FrenchProductPage(props: Props) {
  const product = await find(props);
  if (!product) notFound();
  const text = FR_PRODUCT_TEXTS[product.handle];
  const title = productTitle("fr", product);
  const path = productHref("fr", product.handle);
  const sections = text
    ? {
        omschrijving: `<p>${text.lead}</p>${withFrenchLinks(text.description)}`,
        kenmerken: withFrenchLinks(text.specs),
        pluspunten: "",
        tips: withFrenchLinks(text.tips),
        highlights: text,
      }
    : productSections(product);

  return (
    <div className="mx-auto w-full max-w-[80rem] px-4 py-8 sm:px-6 lg:px-10">
      <JsonLd data={{ "@context": "https://schema.org", ...productNode(inFrench(product), siteUrl + path) }} />
      <JsonLd data={breadcrumbStructuredData([{ name: "Accueil", path: "/fr/" }, { name: "Boutique", path: "/fr/boutique/" }, { name: title, path }])} />
      <nav className="text-sm text-ink/60" aria-label="Fil d’Ariane">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/fr/" className="hover:text-accent">Accueil</Link></li>
          <li aria-hidden>›</li>
          <li><Link href="/fr/boutique/" className="hover:text-accent">Boutique</Link></li>
          <li aria-hidden>›</li>
          <li className="font-medium text-ink">{title}</li>
        </ol>
      </nav>

      <div className="mt-6"><ProductDetail product={product} lang="fr" /></div>

      <ProductInfo
        lang="fr"
        tabs={productInfoTabs({
          ...sections,
          pairs: pairedWith(product),
          included: includedIn(product),
          facts: productFacts(product, "fr"),
          fencing: fenceKinds.test(product.handle),
          lang: "fr",
        })}
      />
      <BoughtTogether products={boughtTogether(product, 4)} lang="fr" />
    </div>
  );
}
