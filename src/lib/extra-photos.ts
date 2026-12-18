/*
 * Natuurhout's own project photos, added to product pages on top of the
 * webshop / WordPress images (which stay untouched). Files live in
 * public/fotos/, resized for the web with their metadata stripped.
 */

export type ExtraPhoto = { src: string; alt: string; caption: string };

const KASTANJE_HEKWERK: ExtraPhoto[] = [
  {
    src: "/fotos/kastanje-hekwerk-weide.jpg",
    alt: "Kastanje hekwerk geplaatst langs een grasveld",
    caption: "Kastanje hekwerk, pas geplaatst",
  },
  {
    src: "/fotos/kastanje-hekwerk-natuurhout.jpg",
    alt: "Kastanje hekwerk van Natuurhout, met het Natuurhout-bordje",
    caption: "Kastanje hekwerk van Natuurhout",
  },
];

const VLECHTSCHERM_HALVE_LATTEN: ExtraPhoto[] = [
  {
    src: "/fotos/hazelaar-vlechtscherm-halve-latten.jpg",
    alt: "Hazelaar vlechtschermen met halve latten, geplaatst tussen ronde palen in een tuin",
    caption: "Hazelaar vlechtschermen met halve latten",
  },
];

const ROBINIA_HEKWERK: ExtraPhoto[] = [
  { src: "/fotos/robinia-hekwerk-hoofdfoto.jpg", alt: "Robinia hekwerk in de avondzon, met gepunte latten en verzinkt draad", caption: "Robinia hekwerk" },
  { src: "/fotos/robinia-hekwerk-1.jpg", alt: "Robinia hekwerk geplaatst langs de straat", caption: "Robinia hekwerk langs de straat" },
  { src: "/fotos/robinia-hekwerk-2.jpg", alt: "Robinia hekwerk van dichtbij, met gepunte latten", caption: "Robinia hekwerk van dichtbij" },
  { src: "/fotos/robinia-hekwerk-3.jpg", alt: "Robinia hekwerk met palen, met zicht op een weide", caption: "Robinia hekwerk met palen" },
  { src: "/fotos/robinia-hekwerk-4.jpg", alt: "Robinia hekwerk in een tuin naast een woning", caption: "Robinia hekwerk in de tuin" },
];

// From "Foto's Natuurhout / Palen" on Drive (Dec 2025), chosen for /project/kastanjepalen/ (Xander, Dec 2026).
const KASTANJE_PALEN: ExtraPhoto[] = [
  { src: "/fotos/kastanje-palen-paletten.jpg", alt: "Paletten kastanje palen op voorraad bij Natuurhout in Zele, in de zon", caption: "Kastanje palen op voorraad" },
  // In use (Xander: palen with hekwerk on them): "Hekwerk 150cm" from Drive and the Ninove project (src/lib/realisaties.ts).
  { src: "/fotos/kastanje-palen-met-hekwerk.jpg", alt: "Ronde kastanje paal met kastanje hekwerk van 1,50 meter eraan vastgemaakt", caption: "Kastanje paal met hekwerk" },
  { src: "/fotos/kastanje-palen-gepunt-opslag.jpg", alt: "Gepunte kastanje palen gestapeld in de opslag", caption: "Gepunte kastanje palen in de opslag" },
  { src: "/fotos/realisaties/ninove-kastanje-hekwerk-06-plaatsing.jpg", alt: "Kastanje hekwerk wordt aan een kastanje paal vastgemaakt, project Ninove", caption: "Hekwerk aan de palen vastmaken (Ninove)" },
  { src: "/fotos/kastanje-palen-punten-dichtbij.jpg", alt: "De punten van kastanje palen van dichtbij", caption: "De punten van dichtbij" },
  { src: "/fotos/realisaties/ninove-kastanje-hekwerk-07-palen-uitzetten.jpg", alt: "Kastanje palen uitgezet in het gras voor een nieuw hekwerk, project Ninove", caption: "Palen uitgezet voor de plaatsing (Ninove)" },
];

const POST_RAIL: ExtraPhoto[] = [
  { src: "/fotos/post-rail.jpg", alt: "Kastanje Post & Rail rond een paddock, met eiken palen en gekloven liggers", caption: "Post & Rail rond een paddock" },
  { src: "/fotos/post-rail-pony.jpg", alt: "Pony achter een Post & Rail afsluiting met gekloven kastanje liggers in eiken palen", caption: "Post & Rail van dichtbij" },
];

/**
 * Webshop photos Natuurhout replaced with a new version, by product handle and
 * the old photo's file name (as in the shop's image URL).
 */
export const REPLACED_SHOP_PHOTOS: Record<string, Record<string, { src: string; alt: string }>> = {
  "kastanje-rasterwerk": {
    // The height chart (Xander, Oct 2026): every height to scale next to a person of 1,80 m.
    "kastanje-hekwerk-5764189.webp": {
      src: "/fotos/kastanje-hekwerk-hoogtes.jpg",
      alt: "Kastanjehekwerk: welke hoogte past bij jou? Alle hoogtes (0,60, 1,00, 1,20, 1,50 en 1,80 m) op schaal naast een persoon van 1,80 m, latafstand 4/5 cm",
    },
  },
};

/** By webshop product handle (/shop/…). */
export const SHOP_EXTRA_PHOTOS: Record<string, ExtraPhoto[]> = {
  "kastanje-rasterwerk": KASTANJE_HEKWERK,
  "hazelaar-vlechtscherm-hasseltre": VLECHTSCHERM_HALVE_LATTEN,
  "robinia-hekwerk": ROBINIA_HEKWERK,
  "post-rail-omheining": POST_RAIL,
};

/** By WordPress product page (/project/…). */
export const PAGE_EXTRA_PHOTOS: Record<string, ExtraPhoto[]> = {
  "/project/rasterwerk-kastanjehout/": KASTANJE_HEKWERK,
  "/project/hazelaar-vlechtscherm-hasseltre/": VLECHTSCHERM_HALVE_LATTEN,
  "/project/robinia-rasterwerk/": ROBINIA_HEKWERK,
  "/project/post-rail-2/": POST_RAIL,
  "/project/kastanjepalen/": KASTANJE_PALEN,
};

/** Thumbnail on product cards (shop, sliders), instead of the first webshop photo. */
export const CARD_PHOTOS: Record<string, string> = {
  "robinia-hekwerk": ROBINIA_HEKWERK[0].src,
  "robinia-poort": "/fotos/robinia-poort.jpg",
  "kastanje-poorten": "/fotos/kastanje-premium-poort.jpg",
  // Xander, 28 Nov 2026: the woven screen from the product page's gallery.
  "hazelaar-scherm-trepanel": "/fotos/web/hazelaar-vlechtscherm-scaled.jpg",
  palen: "/fotos/kastanje-palen.jpg",
  "post-rail-omheining": POST_RAIL[0].src,
};

/** Calculator tiles for "Hekwerk", "Vlechtschermen" and "Post & Rail". */
export const CALCULATOR_HEKWERK_PHOTO = KASTANJE_HEKWERK[0].src;
export const CALCULATOR_VLECHTSCHERM_PHOTO = VLECHTSCHERM_HALVE_LATTEN[0].src;
export const CALCULATOR_POSTRAIL_PHOTO = POST_RAIL[0].src;
