import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Check } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import ProductTabs, { type ProductTab } from "@/components/ProductTabs";
import { compareAtPrice, formatPrice, splitRoll, type Product, type ProductVariant } from "@/lib/catalog";
import { CARD_PHOTOS } from "@/lib/extra-photos";
import type { Included } from "@/lib/product-info";
import { orderTerm } from "@/lib/made-to-order";
import { EMAIL, MOBILE, PHONE, whatsAppHref } from "@/lib/contact";
import { localHref, productHref, productTitle, translate, translator, type Lang } from "@/lib/i18n";
import { WhatsAppIcon } from "@/components/WhatsApp";
import type { LegacyPhoto } from "@/lib/legacy-product";
import type { ProductHighlights } from "@/lib/product-highlights";

/*
 * Everything below a product page's price list: the information tabs with a
 * contact aside, and "Vaak samen gekocht". Shared by the shop pages and the
 * WordPress product pages so both read the same way.
 */

// Shop and WordPress copy keep their own markup (lists, bold, tables); this styles it.
const prose =
  "max-w-3xl space-y-3 leading-7 text-ink/80 [&_a]:text-accent [&_a]:underline [&_h3:first-child]:mt-0 [&_h3]:mt-7 [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ol>li]:list-decimal [&_li>p]:inline [&_strong]:text-ink [&_table]:my-4 [&_table]:w-full [&_table]:overflow-hidden [&_table]:rounded-card [&_table]:bg-white [&_table]:text-sm [&_table]:ring-1 [&_table]:ring-line [&_td]:border-b [&_td]:border-line [&_td]:px-3 [&_td]:py-2 [&_th]:border-b [&_th]:border-line [&_th]:bg-ground/70 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-ink/60";

export function Html({ html }: { html: string }) {
  return <div className={prose} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Wide price tables scroll sideways on a phone instead of widening the page. */
export function PriceTableHtml({ html }: { html: string }) {
  return (
    <div className="overflow-x-auto">
      <Html html={html} />
    </div>
  );
}

const linkClass = "font-medium text-accent hover:text-accent-deep";

const th = "border-b border-line bg-ground/70 px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-ink/60";
const td = "border-b border-line px-3 py-2";

function PriceCell({ variant, roll }: { variant: ProductVariant; roll: number | null }) {
  const was = compareAtPrice(variant);
  return (
    <>
      {was !== null && <del className="mr-1.5 text-ink/45">{formatPrice(was)}</del>}
      <span className={was !== null || variant.promo ? "font-semibold text-accent-deep" : ""}>{formatPrice(variant.price)}</span>
      {variant.promo && <span className="ml-1.5 rounded-full bg-accent px-1.5 py-0.5 text-[11px] font-semibold text-white">Promo</span>}
      {!variant.available && <sup className="ml-0.5 font-semibold text-accent-deep">*</sup>}
      {roll !== null && <span className="block text-xs text-ink/50">rol {roll} m</span>}
    </>
  );
}

/**
 * All prices of a webshop product at a glance, laid out like the WordPress
 * price tables (first option down, second option across), so the overview
 * always carries the shop's current prices.
 */
export function ShopPriceMatrix({ product }: { product: Product }) {
  const split = product.variants.map((v) => v.title.split(" / ").map((part) => splitRoll(part.trim())));
  const grid = product.options.length === 2 && split.every((parts) => parts.length === 2);
  const single = product.variants.length === 1 && product.variants[0].title === "Default Title";
  const term = orderTerm(product.handle);
  const anySoldOut = product.variants.some((v) => !v.available);

  let table: ReactNode;
  if (grid) {
    const rows = [...new Set(split.map((parts) => parts[0].text))];
    const cols = [...new Set(split.map((parts) => parts[1].text))];
    const cell = (r: string, c: string) => {
      const i = split.findIndex((parts) => parts[0].text === r && parts[1].text === c);
      return i < 0 ? null : { variant: product.variants[i], roll: split[i][1].roll ?? split[i][0].roll };
    };
    table = (
      <table className="w-full min-w-[28rem] text-sm">
        <thead>
          <tr>
            <th scope="col" className={th}>{product.options[0]}</th>
            {cols.map((c) => (
              <th key={c} scope="col" className={th}>{product.options[1]} {c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r}>
              <th scope="row" className={`${td} text-left font-medium`}>{r}</th>
              {cols.map((c) => {
                const hit = cell(r, c);
                return <td key={c} className={td}>{hit ? <PriceCell {...hit} /> : <span className="text-ink/30">—</span>}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    );
  } else {
    table = (
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th scope="col" className={th}>{single ? "Artikel" : product.options[0] || "Uitvoering"}</th>
            <th scope="col" className={`${th} text-right`}>Prijs</th>
          </tr>
        </thead>
        <tbody>
          {product.variants.map((variant, i) => (
            <tr key={variant.id}>
              <td className={td}>{single ? product.title : split[i].map((part) => part.text).join(" / ")}</td>
              <td className={`${td} text-right`}><PriceCell variant={variant} roll={split[i].find((part) => part.roll !== null)?.roll ?? null} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  return (
    <figure className="max-w-3xl">
      <figcaption className="mb-2 font-display text-base font-semibold text-ink">{product.title}</figcaption>
      <div className="overflow-x-auto rounded-card bg-white ring-1 ring-line">{table}</div>
      <p className="mt-2 text-xs leading-5 text-ink/55">
        Prijzen incl. btw, zoals in onze webshop.
        {anySoldOut && <> <span className="font-semibold text-accent-deep">*</span> {term.badge}: {term.note}</>}
      </p>
    </figure>
  );
}

/** This product's own strong points and uses, above any "Waarom kiezen voor …" copy. */
function Highlights({ highlights, more, lang }: { highlights: ProductHighlights; more: string; lang: Lang }) {
  const t = translator(lang);
  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h3 className="font-display text-lg font-semibold text-ink">{t("Pluspunten van dit product")}</h3>
        <ul className="mt-3 space-y-2.5">
          {highlights.plus.map(([lead, text, link]) => (
            <li key={lead} className="flex gap-3 leading-7 text-ink/80">
              <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-dark">
                <Check aria-hidden className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
              <span>
                <strong className="text-ink">{lead}</strong>{lang === "fr" && "\u00a0"}: {text}
                {link && (
                  <>
                    {" "}
                    <Link href={localHref(lang, link.href)} className={linkClass}>
                      {link.label} →
                    </Link>
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="font-display text-lg font-semibold text-ink">{t("Waarvoor gebruikt u het?")}</h3>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {highlights.uses.map((use) => (
            <li key={use} className="rounded-card border border-line bg-white px-4 py-2.5 text-sm leading-6 text-ink/80">
              {use}
            </li>
          ))}
        </ul>
      </div>
      {more && (
        <div className="border-t border-line pt-6">
          <Html html={more} />
        </div>
      )}
    </div>
  );
}

/** Small cards under a fence's description: the gate and posts often bought with it. */
function Pairs({ label, products, lang }: { label: string; products: Product[]; lang: Lang }) {
  return (
    <div className="mt-8 border-t border-line pt-5">
      <p className="text-sm font-semibold text-ink">{translate(lang, label)}</p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {products.map((p) => {
          const photo = CARD_PHOTOS[p.handle] ?? p.images[0]?.src;
          return (
            <li key={p.handle}>
              <Link
                href={productHref(lang, p.handle)}
                className="group flex items-center gap-3 rounded-xl border border-line bg-white p-2.5 pr-4 transition-colors hover:border-accent"
              >
                <span className="relative h-14 w-[4.5rem] shrink-0 overflow-hidden rounded-lg bg-brand-soft">
                  {photo && <Image src={photo} alt="" fill sizes="72px" className="object-cover" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold leading-snug text-ink group-hover:text-accent-deep">{productTitle(lang, p)}</span>
                  {p.priceFrom && <span className="block text-xs text-ink/60">{translate(lang, "vanaf")} {formatPrice(p.priceFrom)}</span>}
                </span>
                <span aria-hidden className="text-ink/30 transition-colors group-hover:text-accent">→</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** "Inbegrepen in de prijs" box at the top of a gate's description. */
function IncludedBox({ included, lang }: { included: Included; lang: Lang }) {
  const t = translator(lang);
  const list = (dutch: string[]) => {
    const items = dutch.map((item) => translate(lang, item));
    return items.length > 1 ? `${items.slice(0, -1).join(", ")} ${t("en")} ${items[items.length - 1]}` : items[0];
  };
  return (
    <div className="mb-6 rounded-xl border border-accent/25 bg-accent/5 px-4 py-3.5 text-sm leading-6 text-ink/80">
      <p className="flex gap-2">
        <Check aria-hidden className="mt-1 h-4 w-4 shrink-0 text-accent-deep" />
        <span>
          <strong className="text-ink">{t("Inbegrepen in de prijs:")}</strong> {list(included.inPrice)}.
          {included.notIn && (
            <>
              {" "}
              <strong className="text-ink">{t("Niet inbegrepen:")}</strong> {translate(lang, included.notIn)}.
            </>
          )}
        </span>
      </p>
      {included.tip && <p className="mt-1 pl-6 text-ink/70">{translate(lang, included.tip)}</p>}
    </div>
  );
}

export function productInfoTabs({
  omschrijving,
  included,
  pairs,
  prijzen,
  facts,
  kenmerken,
  pluspunten,
  highlights,
  tips,
  photos,
  fencing,
  lang = "nl",
}: {
  omschrijving: string;
  /** What a gate's price includes (includedIn), at the top of the description. */
  included?: Included;
  /** What is often bought with the product, shown small under the description (pairedWith). */
  pairs?: { label: string; products: Product[] };
  /** Price overview of a WordPress page; omitted when it already shows above. */
  prijzen?: ReactNode;
  facts: { label: string; value: string }[];
  kenmerken: string;
  pluspunten: string;
  /** The product's own pluspunten and uses (src/lib/product-highlights.ts). */
  highlights?: ProductHighlights;
  tips: string;
  photos?: LegacyPhoto[];
  fencing: boolean;
  lang?: Lang;
}): ProductTab[] {
  const t = translator(lang);
  const tabs: (ProductTab | null)[] = [
    {
      id: "omschrijving",
      label: t("Omschrijving"),
      content: (
        <>
          {included && <IncludedBox included={included} lang={lang} />}
          {omschrijving ? <Html html={omschrijving} /> : <p className="text-ink/60">{t("Meer informatie volgt.")}</p>}
          {pairs && <Pairs label={pairs.label} products={pairs.products} lang={lang} />}
        </>
      ),
    },
    prijzen
      ? { id: "prijstabel", label: "Prijstabel", content: prijzen }
      : null,
    facts.length || kenmerken
      ? {
          id: "kenmerken",
          label: t("Kenmerken"),
          content: (
            <div className="space-y-8">
              {facts.length > 0 && (
                <dl className="max-w-3xl divide-y divide-line overflow-hidden rounded-card border border-line bg-white text-sm">
                  {facts.map(({ label, value }) => (
                    <div key={label} className="grid gap-1 px-4 py-3 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-4 sm:px-5">
                      <dt className="font-semibold text-ink">{label}</dt>
                      <dd className="text-ink/75">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {kenmerken && <Html html={kenmerken} />}
            </div>
          ),
        }
      : null,
    highlights || pluspunten
      ? {
          id: "pluspunten",
          label: t("Pluspunten"),
          content: highlights ? <Highlights highlights={highlights} more={pluspunten} lang={lang} /> : <Html html={pluspunten} />,
        }
      : null,
    {
      id: "tips",
      label: t("Tips"),
      content: (
        <div className="space-y-6">
          {tips && <Html html={tips} />}
          <ul className="grid max-w-3xl gap-3 sm:grid-cols-2">
            {fencing && (
              <li className="rounded-card border border-line bg-white p-4 text-sm leading-6 text-ink/75">
                <strong className="block text-ink">{t("Volledige afsluiting plannen?")}</strong>
                {t("Bereken hekwerk, palen, poort en toebehoren in één keer met de")}{" "}
                <Link href={localHref(lang, "/calculator/")} className={linkClass}>{t("afsluitingscalculator")}</Link>.
              </li>
            )}
            <li className="rounded-card border border-line bg-white p-4 text-sm leading-6 text-ink/75">
              <strong className="block text-ink">{t("Twijfelt u over maat of uitvoering?")}</strong>
              {lang === "fr" ? (
                <>
                  Écrivez-nous à <a href={EMAIL.href} className={linkClass}>{EMAIL.label}</a>, nous vous répondons volontiers. Vous pouvez aussi nous
                  envoyer un message via <a href={whatsAppHref(lang)} target="_blank" rel="noopener noreferrer" className={linkClass}>WhatsApp</a>.
                </>
              ) : (
                <>
                  Bel ons op <a href={PHONE.href} className={linkClass}>{PHONE.label}</a> of gsm{" "}
                  <a href={MOBILE.href} className={linkClass}>{MOBILE.label}</a>, of mail naar <a href="mailto:info@natuurhout.be" className={linkClass}>info@natuurhout.be</a>. Ook via{" "}
                  <a href={whatsAppHref(lang)} target="_blank" rel="noopener noreferrer" className={linkClass}>WhatsApp</a> bent u welkom.
                </>
              )}
            </li>
          </ul>
        </div>
      ),
    },
    photos && photos.length > 1
      ? {
          id: "fotos",
          label: "Foto's",
          content: (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {/* Same photos, same order as the gallery: they open its pop-up (PhotoLightbox). */}
              {photos.map((photo, i) => (
                <li key={photo.src}>
                  <a
                    href={photo.href}
                    data-lightbox-index={i}
                    className="group block cursor-zoom-in overflow-hidden rounded-card border border-line bg-white"
                  >
                    <span className="relative block aspect-square overflow-hidden bg-brand-soft/40">
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </span>
                    {photo.caption && <span className="block px-3 py-2 text-xs text-ink/70">{photo.caption}</span>}
                  </a>
                </li>
              ))}
            </ul>
          ),
        }
      : null,
    {
      id: "levering",
      label: t("Levering & afhalen"),
      content: (
        <div className="grid max-w-3xl gap-3 sm:grid-cols-2">
          <div className="rounded-card border border-line bg-white p-5 text-sm leading-6 text-ink/75">
            <strong className="block font-display text-base text-ink">{t("Afhalen in Zele")}</strong>
            {`Adolf Van Der Moerenstraat 39, 9240 Zele. ${t("Bel of mail even vooraf, dan staat uw bestelling klaar.")}`}
          </div>
          <div className="rounded-card border border-line bg-white p-5 text-sm leading-6 text-ink/75">
            <strong className="block font-display text-base text-ink">{t("Levering")}</strong>
            {t("Levering is mogelijk. De kosten hangen af van de locatie; grotere bestellingen leveren we aan een gereduceerd tarief.")}
          </div>
        </div>
      ),
    },
  ];
  return tabs.filter((tab): tab is ProductTab => tab !== null);
}

export function ProductInfo({ tabs, lang = "nl" }: { tabs: ProductTab[]; lang?: Lang }) {
  const t = translator(lang);
  const phones = (
    <>
      <a href={PHONE.href} className="block font-medium text-accent hover:text-accent-deep">{PHONE.label}</a>
      <a href={MOBILE.href} className="block font-medium text-accent hover:text-accent-deep">Gsm {MOBILE.label}</a>
    </>
  );
  return (
    <section id="productinfo" className="mt-14 grid scroll-mt-6 grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
      <h2 className="sr-only">{t("Productinformatie")}</h2>
      <ProductTabs tabs={tabs} />
      <aside className="space-y-4 lg:pt-14">
        <div className="rounded-card border border-line bg-white p-6">
          <p className="font-display text-lg font-semibold">{t("Vragen over dit product?")}</p>
          <p className="mt-2 text-sm text-ink/70">
            {t("Bel, mail of WhatsApp ons voor advies op maat, een prijs voor een grotere hoeveelheid of een afspraak in Zele.")}
          </p>
          <div className="mt-4 space-y-1.5 text-sm">
            {lang === "nl" && phones}
            {lang === "fr" && <a href={EMAIL.href} className="block font-semibold text-accent hover:text-accent-deep">{EMAIL.label}</a>}
            <a href={whatsAppHref(lang)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-medium text-[#128c43] hover:text-ink">
              <WhatsAppIcon className="h-4 w-4" /> {t("Stuur ons een WhatsApp")}
            </a>
            {lang === "nl" ? <a href="mailto:info@natuurhout.be" className="block text-ink/70 hover:text-accent">info@natuurhout.be</a> : phones}
          </div>
          <Link href={localHref(lang, "/offerte-aanvragen/#andere-vraag")} className="mt-4 inline-flex text-sm font-medium text-accent hover:text-accent-deep">
            {`${t("Offerte aanvragen")} →`}
          </Link>
        </div>
        <div className="rounded-card bg-brand-dark p-6 text-white">
          <p className="font-display text-lg font-semibold">{t("Complete afsluiting?")}</p>
          <p className="mt-2 text-sm text-white/70">{t("Stel hekwerk, palen en poort samen en zie meteen een richtprijs.")}</p>
          <Link href={localHref(lang, "/calculator/")} className="mt-4 inline-flex text-sm font-medium text-accent-bright hover:text-white">{`${t("Naar de calculator")} →`}</Link>
        </div>
      </aside>
    </section>
  );
}

export function BoughtTogether({ products, lang = "nl" }: { products: Product[]; lang?: Lang }) {
  const t = translator(lang);
  if (!products.length) return null;
  return (
    <section className="mt-16 border-t border-line pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold">{t("Vaak samen gekocht")}</h2>
          <p className="mt-1 text-sm text-ink/60">{t("Wat u meestal nodig hebt om dit product te plaatsen of aan te vullen.")}</p>
        </div>
        <Link href={localHref(lang, "/shop/")} className="text-sm font-medium text-accent hover:text-accent-deep">
          {`${t("Bekijk het volledige assortiment")} →`}
        </Link>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {products.map((item) => <ProductCard key={item.handle} product={item} lang={lang} />)}
      </div>
    </section>
  );
}
