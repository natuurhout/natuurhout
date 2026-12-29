/*
 * French name and address (/fr/produit/<slug>/) per product handle. The texts
 * of the product pages are in product-texts.ts (not needed in the browser).
 * A product that is not listed keeps its Dutch name and handle.
 */
export const FR_PRODUCTS: Record<string, { slug: string; title: string }> = {
  "kastanje-rasterwerk": { slug: "ganivelles-chataignier", title: "Ganivelles en châtaignier" },
  "robinia-hekwerk": { slug: "ganivelles-robinier", title: "Ganivelles en robinier" },
  "hazelaar-hekwerk": { slug: "cloture-noisetier", title: "Clôture en noisetier" },
  "kastanje-hekwerk-1-50m": { slug: "ganivelles-chataignier-180-cm-grisees", title: "Ganivelles en châtaignier 1,80 m (7/8 cm) – 5 mètres" },
  "kastanje-hekwerk-100cm-4-5cm": { slug: "ganivelles-chataignier-100-cm-4-5-cm-grisees", title: "Ganivelles en châtaignier 100 cm (4/5 cm)" },
  "kastanje-hekwerk-100cm-7-9cm": { slug: "ganivelles-chataignier-100-cm-7-9-cm-grisees", title: "Ganivelles en châtaignier 100 cm (7/9 cm)" },
  "kastanje-hekwerk-120cm-4-5cm-vergrijsd": { slug: "ganivelles-chataignier-120-cm-4-5-cm-grisees", title: "Ganivelles en châtaignier 120 cm (4,5/5 cm) grisées" },
  "hazelaar-hekwerk-120cm-3-5cm-sale": { slug: "cloture-noisetier-120-cm-3-5-cm-promo", title: "Clôture en noisetier 120 cm (3/5 cm)" },
  "kastanje-hekwerk-90cm-3-draden-sale": { slug: "ganivelles-chataignier-90-cm-3-fils-promo", title: "Ganivelles en châtaignier 90 cm (3 fils)" },
  "kastanje-hekwerk-90cm-2-draden-sale": { slug: "ganivelles-chataignier-90-cm-2-fils-promo", title: "Ganivelles en châtaignier 90 cm (2 fils)" },
  "post-rail-omheining": { slug: "cloture-post-rail", title: "Clôture Post & Rail" },

  "kastanje-poorten": { slug: "portillon-premium-chataignier", title: "Portillon premium en châtaignier" },
  "kastanje-poort-geschroefd": { slug: "portillon-visse-chataignier", title: "Portillon vissé en châtaignier" },
  "robinia-poort": { slug: "portillon-robinier", title: "Portillon en robinier" },
  "hazelaar-poort": { slug: "portillon-noisetier", title: "Portillon en noisetier" },
  "cleft-field-poorten": { slug: "barriere-cleft-field", title: "Barrières de prairie Cleft & Field" },
  "hardhouten-veldpoort": { slug: "barriere-bois-dur", title: "Barrière de prairie en bois dur" },
  "kastanje-kaderpoort": { slug: "portail-a-cadre-chataignier", title: "Portail à cadre en châtaignier" },
  "kastanje-kaderpoort-geschroefd": { slug: "portail-a-cadre-visse", title: "Portail à cadre vissé en châtaignier" },
  "kastanje-kaderpoort-premium": { slug: "portail-a-cadre-premium", title: "Portail à cadre premium en châtaignier" },
  "beslag-hang-sluitwerk": { slug: "ferrures-et-fermetures", title: "Ferrures et fermetures pour portails" },

  palen: { slug: "piquets-chataignier", title: "Piquets en châtaignier" },
  "kastanje-palen-copy": { slug: "piquets-chataignier-avec-postsaver", title: "Piquets en châtaignier avec Postsaver" },
  "robinia-palen": { slug: "piquets-robinier", title: "Piquets en robinier" },
  "vierkant-gezaagde-robinia-palen": { slug: "poteaux-scies-robinier", title: "Poteaux sciés en robinier" },
  "halfronde-palen": { slug: "piquets-demi-ronds-chataignier", title: "Piquets demi-ronds en châtaignier" },
  "eiken-palen": { slug: "poteaux-chene", title: "Poteaux en chêne" },
  "eiken-palen-met-postsaver": { slug: "poteaux-chene", title: "Poteaux en chêne avec Postsaver (posé par Natuurhout)" },
  "kastanje-paal-met-postsaver": { slug: "postsaver", title: "Postsaver – protection pour poteaux" },
  "paalhouder-met-punt-rond": { slug: "support-de-poteau-rond", title: "Support de poteau rond à enfoncer" },

  "hazelaar-vlechtscherm-hasseltre": { slug: "panneau-noisetier-hasseltre", title: "Panneau tressé en noisetier – Hasseltre" },
  "hazelaar-scherm-trepanel": { slug: "panneau-noisetier-trepanel", title: "Panneau tressé en noisetier – Trepanel" },
  "hazelaar-vlechtscherm-80cm-hoog-x-150cm-breed": { slug: "panneau-noisetier-80-x-150-cm", title: "Panneau tressé en noisetier 80 cm de haut x 150 cm de large" },
  "tuinbakken-hazelaar": { slug: "bac-potager-noisetier", title: "Bacs potagers en noisetier" },
  "plantenbak-cortenstaal": { slug: "bac-a-plantes-acier-corten", title: "Bac à plantes en acier corten" },
  "lariks-planken-delen": { slug: "planches-meleze", title: "Planches de mélèze non délignées" },

  "schapengaas-nexum-basic": { slug: "grillage-mouton-nexum-basic", title: "Grillage à moutons Nexum Basic" },
  "schapengaas-nexum-licht": { slug: "grillage-mouton-nexum-leger", title: "Grillage à moutons Nexum Léger" },
  "schapengaas-nexum-zwaar": { slug: "grillage-mouton-nexum-lourd", title: "Grillage à moutons Nexum Lourd" },
  "nexum-x": { slug: "grillage-mouton-nexum-x", title: "Grillage à moutons Nexum X" },
  "schapengaas-fx": { slug: "grillage-mouton-fx-wire-heavy", title: "Grillage à moutons FX-Wire Heavy" },
  kippengaas: { slug: "grillage-a-poules", title: "Grillage à poules" },

  houtschroeven: { slug: "vis-a-bois", title: "Vis à bois" },
  "hekwerk-draadverbinders": { slug: "raccords-de-fil", title: "Raccords de fil pour ganivelles" },
  "tuin-voorhamer": { slug: "masses", title: "Masses" },
  grondboor: { slug: "tariere", title: "Tarière" },
  snelbeton: { slug: "beton-rapide", title: "Béton rapide 25 kg" },
};
