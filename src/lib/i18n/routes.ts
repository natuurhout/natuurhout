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
  "/tipsenideeen/": "/fr/conseils/",
  "/tipsenideeen/kastanje-hekwerk-en-poort-plaatsen/": "/fr/conseils/poser-ganivelles-et-portillon/",
  "/wat-is-kastanjehout/": "/fr/conseils/bois-de-chataignier/",
  "/kastanjehout-bewerken-en-behandelen-wat-je-moet-weten/": "/fr/conseils/travailler-et-traiter-le-chataignier/",
  "/waarom-kastanjehout-de-perfecte-keuze-is-voor-jouw-omheining/": "/fr/conseils/pourquoi-une-cloture-en-chataignier/",
  "/voorbeeld-hangsluitwerk-franse-poorten/": "/fr/conseils/ferrures-et-fermetures-exemples/",
  "/tamme-kastanje/": "/fr/conseils/le-chataignier/",
  "/waarom-is-kastanjehout-zo-ecologisch/": "/fr/conseils/chataignier-bois-ecologique/",
  "/tips-duurzaam-houtgebruik-in-tuin/": "/fr/conseils/bois-durable-au-jardin/",
  "/kastanjes-bewaren/": "/fr/conseils/conserver-les-chataignes/",
  "/calculator/": "/fr/calculateur/",
  "/offerte-aanvragen/": "/fr/devis/",
  "/winkelmandje/": "/fr/panier/",
  "/afrekenen/": "/fr/paiement/",
  "/afrekenen/bedankt/": "/fr/paiement/merci/",
  "/algemene-voorwaarden-van-beho-comm-v/": "/fr/conditions-generales/",
  "/privacyverklaring/": "/fr/confidentialite/",
  "/gebruiksvoorwaarden/": "/fr/conditions-utilisation/",
  "/cookiebeleid-eu/": "/fr/cookies/",
  "/verzoek-toegang-tot-data/": "/fr/mes-donnees/",
  "/shop/": "/fr/produits/",
  "/shop/kastanje/": "/fr/produits/",
  "/producten/": "/fr/produits/",
  "/veelgesteldevragen/": "/fr/faq/",
  "/aanbiedingen-2/": "/fr/produits/#sale",
  "/landelijke-afsluiting/": "/fr/produits/#raster",
  "/houten-tuinpoorten/": "/fr/produits/#poorten",
  "/assortiment/afsluitingen/": "/fr/produits/#raster",
  "/assortiment/poorten/": "/fr/produits/#poorten",
  "/assortiment/palen/": "/fr/produits/#palen",
  "/assortiment/vlechtschermen/": "/fr/produits/#vlechtschermen",
  "/assortiment/tuinproducten/": "/fr/produits/#tuinbakken",
  "/assortiment/plaatsingsmateriaal/": "/fr/produits/#plaatsing-materiaal",
  // Its French page is the premium portillon, which has a part on made to measure.
  "/project/maatwerk-poorten/": "/fr/produit/portillon-premium-chataignier/",
};

/** Live since 22 Dec 2026. False hides the French site again: noindex, no NL / FR in the header, not in the sitemap. */
export const FR_LIVE = true;
