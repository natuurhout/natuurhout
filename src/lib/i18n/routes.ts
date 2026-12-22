/**
 * Dutch path → French path. Only pages that exist in French (src/app/fr/):
 * every link to a page that is not listed goes to the Dutch page. The product
 * pages (/shop/…, /project/…) follow from products.ts (localHref). The French
 * shop is one page, so the group pages open its section.
 */
export const FR_ROUTES: Record<string, string> = {
  "/": "/fr/",
  "/contact/": "/fr/contact/",
  "/over-ons/": "/fr/a-propos/",
  "/shop/": "/fr/boutique/",
  "/producten/": "/fr/boutique/",
  "/veelgesteldevragen/": "/fr/boutique/#faq",
  "/aanbiedingen-2/": "/fr/boutique/#sale",
  "/landelijke-afsluiting/": "/fr/boutique/#raster",
  "/houten-tuinpoorten/": "/fr/boutique/#poorten",
  "/assortiment/afsluitingen/": "/fr/boutique/#raster",
  "/assortiment/poorten/": "/fr/boutique/#poorten",
  "/assortiment/palen/": "/fr/boutique/#palen",
  "/assortiment/vlechtschermen/": "/fr/boutique/#vlechtschermen",
  "/assortiment/tuinproducten/": "/fr/boutique/#tuinbakken",
  "/assortiment/plaatsingsmateriaal/": "/fr/boutique/#plaatsing-materiaal",
  // Its French page is the premium portillon, which has a part on made to measure.
  "/project/maatwerk-poorten/": "/fr/produit/portillon-premium-chataignier/",
};

/** False until Natuurhout approves the French site: /fr/ is then noindex and nothing links to it. */
export const FR_LIVE = false;
