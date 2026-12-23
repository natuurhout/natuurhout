export const siteUrl = "https://www.natuurhout.be";

/** Share image (Facebook, WhatsApp …) for a page without a photo of its own. */
export const DEFAULT_OG_IMAGE = {
  url: "/fotos/web/kastanje-hekwerk-gazon-bestelwagen.jpg",
  width: 1400,
  height: 1050,
  alt: "Kastanje hekwerk op een gazon, met de Natuurhout bestelwagen erachter",
};

// Fail closed: staging stays blocked unless the cutover deployment explicitly
// opts into indexing with SITE_INDEXING_ENABLED=true.
export const siteIndexingEnabled = process.env.SITE_INDEXING_ENABLED === "true";
