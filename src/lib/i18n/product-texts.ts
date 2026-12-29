import type { ProductHighlights } from "@/lib/product-highlights";

/*
 * French texts of the product pages, per product handle: translated from the
 * shop copy (products.json, product-copy.ts) and product-highlights.ts. Copy
 * that only repeats the pluspunten is left out. Server only: imported by the
 * French product page, not by client components.
 */
export type FrenchText = ProductHighlights & {
  /** First lines beside the photo and the meta description. */
  lead: string;
  /** HTML per tab. */
  description?: string;
  specs?: string;
  tips?: string;
};

const ul = (...items: string[]) => `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;
const spec = (...rows: [string, string][]) => ul(...rows.map(([name, value]) => `<strong>${name}\u00a0:</strong> ${value}`));
/** Link by Dutch address: the page maps it to the French one (localHref). */
const a = (href: string, label: string) => `<a href="${href}">${label}</a>`;

const GREYED: ProductHighlights["plus"] = [
  ["Déjà grisées naturellement", "ces rouleaux sont restés un temps dehors\u00a0: le bois a déjà la teinte gris argenté que le châtaignier prend après quelques années."],
  ["Neuves et jamais utilisées", "le grisaillement est purement esthétique et n’enlève rien à la solidité ni à la durée de vie."],
  ["Prix spécial", "plus avantageux que le même rouleau du nouveau stock. Jusqu’à épuisement."],
];
const GREYED_LEAD =
  "Ces rouleaux de ganivelles en châtaignier sont en stock depuis un certain temps\u00a0: le bois a déjà pris un bel aspect grisé naturel. Idéal si vous cherchez du caractère à prix réduit.";
const GREYED_SPECS =
  "<h3>État du produit</h3><p>Ces ganivelles sont entièrement neuves et n’ont jamais servi. Stockées en plein air, elles ont grisé naturellement. C’est purement esthétique et cela ne change rien à la qualité ni à la durée de vie.</p>";

const FRAME_DESCRIPTION =
  "<p>Vous le garnissez vous-même de lattes, d’un morceau de ganivelle ou de grillage, ou vous le laissez ouvert.</p><h3>Compris dans le prix</h3>" +
  ul("2 poteaux de portail en châtaignier", "Ferrures et fermeture (galvanisées)") +
  "<h3>Délai</h3><p>Sur demande\u00a0: nous fabriquons votre portail à cadre en ±3 jours ouvrables. Besoin d’une autre dimension\u00a0? Demandez-nous.</p>";
const FRAME_SIZES: ProductHighlights["plus"][number] = ["Aux dimensions de votre passage", "hauteurs de 80 à 180 cm, largeurs de 100 à 210 cm."];
const FRAME_POSTS: ProductHighlights["plus"][number] = ["Livré complet", "avec 2 poteaux en châtaignier, les ferrures et la fermeture."];

const POSTSAVER_LEAD =
  "Les poteaux en bois pourrissent souvent à l’endroit où l’air et le sol se rencontrent, alors que le reste du bois reste intact. Le Postsaver évite ce problème et peut doubler la durée de vie de vos poteaux.";
const POSTSAVER_HOW =
  "Le Postsaver est une gaine de protection avec une couche extérieure solide en polyéthylène et une couche de bitume fusible à l’intérieur. Elle se place à l’endroit critique, à la limite entre l’air et le sol.";

const EN = "EN 10218-2, EN 10223-5 et EN 10244-2";
const MESH_COMBINE = `À combiner avec des ${a("/project/kastanjepalen/", "piquets en châtaignier")} ou des ${a("/project/robinia-palen/", "piquets en robinier")} pour un aspect naturel.`;

export const FR_PRODUCT_TEXTS: Record<string, FrenchText> = {
  // ── Clôtures ───────────────────────────────────────────────────────────
  "kastanje-rasterwerk": {
    lead: "Les ganivelles en châtaignier de Natuurhout forment une clôture naturelle et chaleureuse, parfaite pour les jardins champêtres, les prairies et les séparations décoratives.",
    description: `<p>Combinez-les avec nos ${a("/project/franse-poorten/", "portillons en châtaignier")} et nos ${a("/project/kastanjepalen/", "piquets en châtaignier")} pour un ensemble complet et harmonieux.</p><h3>Portillons et piquets assortis</h3><p>Nos portillons donnent accès à votre terrain dans le même style que la clôture. Les piquets sont ronds et appointés à la base, dans le même châtaignier européen que les ganivelles. Vous pouvez aussi choisir des ${a("/project/robinia-palen/", "piquets en robinier")}, qui durent encore plus longtemps dans le sol.</p>`,
    plus: [
      ["Lattes fendues et appointées", "le vrai style champêtre\u00a0; le bois prend une belle teinte gris argenté."],
      ["Jusqu’à 25 ans de durée de vie", "le tanin naturel protège le châtaignier, sans traitement ni entretien."],
      ["Fil de fer doublement galvanisé", "les lattes tiennent bien et la clôture reste tendue."],
      ["Hauteurs de 60 à 180 cm", "écartement des lattes de 4,5/5 cm (rouleau de 5 m) ou de 7,5/8 cm (rouleau de 10 m, 5 m pour les grandes hauteurs)."],
      ["Facile à poser", "le rouleau suit les courbes et les terrains vallonnés\u00a0; il suffit de le tendre entre les piquets et de le fixer."],
    ],
    uses: [
      "Clôture de jardin, devant ou derrière la maison",
      "Prairie pour moutons, chèvres, ânes ou cochons",
      "Enclos pour poules ou chiens",
      "Protection autour d’une piscine, d’un étang ou d’une aire de jeux",
      "Délimitation d’un potager ou d’une allée",
      "Clôture verte avec des plantes grimpantes",
    ],
  },
  "robinia-hekwerk": {
    lead: "Vous cherchez une clôture robuste et durable à l’aspect naturel\u00a0? Les ganivelles en robinier tiennent des années sans entretien.",
    description: `<p>Elles se composent de solides lattes de robinier rabotées et poncées, reliées par du fil de fer galvanisé. Elles ont ainsi un aspect plus régulier que les ${a("/project/rasterwerk-kastanjehout/", "ganivelles en châtaignier")}. Idéales pour les clôtures champêtres, les plaines de jeux, les prairies ou comme délimitation décorative dans un jardin ou un parc.</p>`,
    tips: `<p><strong>Pose\u00a0:</strong> combinez-les avec des ${a("/project/robinia-palen/", "piquets en robinier")} ou des ${a("/project/kastanjepalen/", "piquets en châtaignier")}. La fixation se fait de préférence avec des ${a("/shop/houtschroeven/", "vis à bois")}. Nous avons aussi un ${a("/shop/robinia-poort/", "portillon en robinier")} assorti.</p><p><strong>Entretien\u00a0:</strong> aucun. Le robinier grisaille naturellement vers une élégante teinte gris argenté. Pour garder la couleur chaude du bois, traitez la clôture avec une huile naturelle ou une lasure anti-UV.</p>`,
    plus: [
      ["Classe de durabilité 1", "le robinier dure de 25 à 40 ans\u00a0: le bois le plus durable de nos trois clôtures."],
      ["Aspect plus régulier", "lattes rabotées et poncées, plus lisses et plus droites que le châtaignier."],
      ["Aucun traitement nécessaire", "résiste naturellement aux intempéries, à l’humidité et aux insectes."],
      ["Suit le terrain", "le rouleau s’adapte aux courbes et aux terrains vallonnés."],
      ["Portillon assorti en robinier", "avec les mêmes lattes, pour un bel ensemble."],
    ],
    uses: ["Clôture de jardin naturelle à l’aspect moderne", "Plaines de jeux, écoles et parcs", "Prairies et enclos pour animaux", "Délimitation décorative dans un jardin ou un parc"],
  },
  "hazelaar-hekwerk": {
    lead: "Notre clôture en noisetier est fabriquée de façon artisanale et solidement reliée par du fil de fer galvanisé. Une solution pratique, élégante et abordable pour votre jardin.",
    description: `<p>Le noisetier est un peu moins durable que le châtaignier, mais il reste beau et solide pendant des années, surtout si vous posez la clôture juste au-dessus du sol. Vous prolongez ainsi sa durée de vie sans entretien ni traitement.</p><p>Combinez-la avec un ${a("/project/hazelaar-poorten/", "portillon en noisetier")} assorti pour une clôture complète.</p>`,
    plus: [
      ["La plus avantageuse de nos clôtures en bois", "une clôture champêtre à un prix intéressant par rouleau."],
      ["Fabrication artisanale", "lattes de noisetier reliées par du fil de fer galvanisé."],
      ["Aspect fin et champêtre", "fines lattes de noisetier, écartement de 3/5 cm (rouleau de 5 m) ou de 7/9 cm (rouleau de 10 m)."],
      ["Sans entretien", "posez-la juste au-dessus du sol\u00a0: elle reste belle et solide pendant des années."],
      ["Facile à adapter", "simple à poser et à ajuster aux dimensions de votre jardin."],
    ],
    uses: ["Clôture de jardin champêtre", "Poulailler et enclos pour poules", "Délimitation d’un parterre ou d’un potager", "Clôture complète avec un portillon en noisetier"],
  },
  "kastanje-hekwerk-1-50m": {
    lead: GREYED_LEAD,
    specs: GREYED_SPECS,
    plus: [...GREYED, ["1,80 m de haut", "une clôture haute et solide, écartement des lattes de 7/8 cm."]],
    uses: ["Haute séparation de terrain", "Terrain ou enclos pour chiens", "Prairies et poulaillers", "Délimitation d’un potager ou d’une allée"],
  },
  "kastanje-hekwerk-100cm-4-5cm": {
    lead: GREYED_LEAD,
    specs: GREYED_SPECS,
    plus: [...GREYED, ["Faible écartement (4/5 cm)", "retient bien aussi les petits animaux. Rouleau de 5 m."]],
    uses: ["Clôture de jardin de 1 m de haut", "Enclos pour poules et potager", "Délimitation de parterres et d’allées"],
  },
  "kastanje-hekwerk-120cm-4-5cm-vergrijsd": {
    lead: GREYED_LEAD,
    specs: GREYED_SPECS,
    plus: [...GREYED, ["Écartement de 4,5/5 cm", "rouleau de 1,20 m de haut et 5 m de long. Il n’y en a qu’un."]],
    uses: ["Clôture de jardin de 1,20 m de haut", "Enclos pour poules et potager", "Délimitation de prairie"],
  },
  "hazelaar-hekwerk-120cm-3-5cm-sale": {
    lead: "Un rouleau de clôture en noisetier de 1,20 m de haut, écartement de 3/5 cm, rouleau de 5 m, à 45\u00a0% de réduction sur le prix normal de 69\u00a0€. Il n’y en a qu’un.",
    plus: [["45\u00a0% de réduction", "sur le prix normal du même rouleau. Jusqu’à épuisement."]],
    uses: ["Clôture de jardin de 1,20 m de haut", "Enclos pour poules et potager"],
  },
  "kastanje-hekwerk-90cm-2-draden-sale": {
    lead: "Un rouleau de ganivelles en châtaignier de 90 cm de haut, à 2 fils, rouleau de 5 m, à 45\u00a0% de réduction sur le prix normal de 79\u00a0€. Il n’y en a qu’un.",
    plus: [["45\u00a0% de réduction", "sur le prix normal du rouleau de 90 cm. Jusqu’à épuisement."]],
    uses: ["Clôture de jardin de 90 cm de haut", "Délimitation de parterres et d’allées"],
  },
  "kastanje-hekwerk-90cm-3-draden-sale": {
    lead: "Un rouleau de ganivelles en châtaignier de 90 cm de haut, à 3 fils, rouleau de 5 m. Il n’y en a qu’un.",
    plus: [["Pièce unique", "un seul rouleau à ce prix. Jusqu’à épuisement."]],
    uses: ["Clôture de jardin de 90 cm de haut", "Délimitation de parterres et d’allées"],
  },
  "kastanje-hekwerk-100cm-7-9cm": {
    lead: GREYED_LEAD,
    specs: GREYED_SPECS,
    plus: [...GREYED, ["Écartement ouvert (7/8 cm)", "léger et champêtre. Rouleau de 5 m."]],
    uses: ["Clôture de jardin de 1 m de haut", "Prairie pour moutons ou chèvres", "Délimitation champêtre d’un jardin ou d’un terrain"],
  },
  "post-rail-omheining": {
    lead: "Donnez à votre propriété un aspect chaleureux et rustique avec notre clôture Post & Rail en châtaignier. Pour les chevaux, les moutons ou d’autres animaux, elle allie l’utile à l’esthétique.",
    description:
      "<p>Choisissez entre deux ou trois lisses, selon la taille et la force de vos animaux. La clôture convient aussi comme délimitation décorative du jardin.</p>",
    specs: `<h3>Détails techniques</h3>${ul(
      "Assemblage à tenon et mortaise, pour une construction solide et robuste",
      "Peut être combinée avec du grillage pour les petits animaux comme les poules, les moutons et les chèvres",
      "Finition sciée\u00a0: un côté scié, l’autre peut être lisse",
      "Deux ou trois lisses, selon vos besoins",
    )}`,
    plus: [
      ["Assemblage à tenon et mortaise", "les lisses se glissent dans les trous des poteaux\u00a0: solide et robuste."],
      ["Deux ou trois lisses", "poteaux à 2 ou 3 trous, selon les animaux."],
      ["Châtaignier non traité", "naturellement durable et résistant aux intempéries."],
      ["À combiner avec du grillage", "pour les petits animaux comme les moutons, les chèvres ou les poules."],
    ],
    uses: ["Prairie pour chevaux et ferme", "Vaches et alpagas", "Délimitation décorative d’un jardin ou d’une allée", "Avec du grillage à moutons pour le petit bétail"],
  },

  // ── Portails et portillons ─────────────────────────────────────────────
  "kastanje-poorten": {
    lead: "Un portillon en châtaignier est le choix idéal si vous cherchez un portillon de jardin durable et authentique, presque sans entretien. Il est livré avec 2 poteaux, les ferrures et la fermeture.",
    description:
      "<p>Tout est compris\u00a0: vous pouvez commencer aussitôt à poser votre portillon. Le châtaignier est connu pour sa longue durée de vie et sa résistance naturelle à l’humidité et à la pourriture, sans traitement chimique. Ces portillons se combinent parfaitement avec des ganivelles en châtaignier ou une clôture Post &amp; Rail.</p><h3>Finition et aspect</h3><p>Les portillons ont une couleur brun clair chaleureuse et un veinage vivant. Avec le temps, le bois prend naturellement une belle teinte gris argenté, sans effet sur la solidité ni la durée de vie. Pour garder la couleur d’origine, vous pouvez traiter le portillon avec une huile naturelle ou une lasure d’extérieur.</p><h3>Sur mesure</h3><p>En standard jusqu’à 2,10 m de large et 1,80 m de haut, autres dimensions sur demande. Un portillon sur mesure est livré en ±2 semaines. Envoyez-nous vos dimensions par e-mail à <a href=\"mailto:info@natuurhout.be\">info@natuurhout.be</a>.</p>",
    specs: `<h3>Caractéristiques techniques</h3>${spec(["Essence", "châtaignier européen"], ["Matériau", "massif, non imprégné"], ["Usage", "extérieur"], ["Classe de durabilité", "2"], ["Entretien", "minimal"], ["Style", "champêtre / naturel"])}`,
    tips: "<p><strong>Conseil de Natuurhout\u00a0:</strong> fixez le poteau du portillon avec un peu de béton rapide ou une jambe de force, pour qu’il soit le plus stable possible.</p>",
    plus: [
      ["Assemblage à tenon et mortaise", "fabrication artisanale et très solide\u00a0: notre portillon en châtaignier le plus robuste."],
      ["Livré complet", "avec 2 poteaux en châtaignier, les ferrures et la fermeture\u00a0: prêt à poser."],
      ["Même style que la clôture", "lattes de châtaignier fendues, parfaitement assorties aux ganivelles."],
      ["Non traité et durable", "classe de durabilité 2, résiste aux intempéries sans entretien."],
      ["Aussi sur mesure", "d’autres largeurs et hauteurs sont fabriquées sur commande."],
    ],
    uses: ["Accès dans une clôture en châtaignier", "Portillon pour le jardin ou une allée", "Entrée d’une prairie ou d’un terrain", "Deux portillons ensemble comme portail double pour une allée carrossable"],
  },
  "kastanje-poort-geschroefd": {
    lead: "Le portillon vissé en châtaignier est un portillon de jardin solide et fonctionnel en châtaignier européen durable. Il est livré avec 2 poteaux, les ferrures et la fermeture.",
    description: `<p>C’est une alternative avantageuse à notre ${a("/project/franse-poorten/", "portillon premium en châtaignier")}, fabriqué avec un assemblage traditionnel à tenon et mortaise. Grâce à sa construction vissée, ce portillon est plus léger, sans perdre en stabilité.</p><p>Vous souhaitez une fabrication sur mesure\u00a0? C’est possible jusqu’à 2 m de large. Écrivez-nous à <a href="mailto:info@natuurhout.be">info@natuurhout.be</a>.</p>`,
    specs: "<h3>Construction vissée</h3><p>Les lattes en châtaignier sont solidement fixées avec des vis à bois. Le portillon est facile à poser et convient à un usage quotidien.</p>",
    plus: [
      ["Petit budget", "une alternative plus avantageuse au portillon premium en châtaignier."],
      ["Plus léger, mais stable", "vissé au lieu d’assemblé à tenon et mortaise, sans perdre en solidité."],
      ["Livré complet", "avec 2 poteaux, les ferrures et la fermeture."],
      ["Sans entretien", "châtaignier non traité, résistant à l’humidité, aux moisissures et aux insectes."],
      ["Sur mesure jusqu’à 2 m de large", "demandez-le-nous par e-mail."],
    ],
    uses: ["Accès dans une clôture de jardin", "Poulailler ou enclos pour poules", "Petit portillon pour un potager ou un parterre", "Fermeture champêtre d’un jardin ou d’un terrain"],
  },
  "robinia-poort": {
    lead: "Ce portillon en robinier allie charme naturel, savoir-faire et solidité. Le cadre est fait de profilés de robinier rabotés de 7x5 cm, vissés et chevillés.",
    description:
      "<p>Le remplissage se compose de lattes de robinier identiques à celles de nos ganivelles en robinier. Elles sont prépercées et solidement vissées sur le cadre, pour un ensemble solide et un aspect plus régulier que les portillons traditionnels en châtaignier.</p>",
    specs: `<h3>Caractéristiques techniques</h3>${spec(["Matériau", "robinier (faux acacia) raboté, profilés de 7x5 cm"], ["Compris", "ferrures et fermeture"], ["Non compris", `${a("/shop/vierkant-gezaagde-robinia-palen/", "les poteaux")} (vendus séparément)`])}`,
    tips: "<p><strong>Conseil de pose\u00a0:</strong> placez d’abord le poteau auquel le portillon sera suspendu (avec du béton rapide si possible). Suspendez-y ensuite le portillon avec les ferrures fournies. Vous avez alors la mesure pour l’autre poteau\u00a0: fixez-le dans le sol et montez la fermeture sur le portillon et le poteau.</p>",
    plus: [
      ["Vissé et chevillé", "un cadre en profilés de robinier rabotés de 7x5 cm, vissés et assemblés avec des chevilles\u00a0: très solide."],
      ["Mêmes lattes que les ganivelles en robinier", "prépercées et vissées, pour un ensemble régulier."],
      ["Avec ferrures et fermeture", "les charnières et la fermeture sont comprises."],
      [
        "Poteaux séparés",
        "les poteaux ne sont pas compris. Nous conseillons des poteaux sciés carrés en robinier\u00a0: réguliers et aussi durables que le portillon.",
        { href: "/shop/vierkant-gezaagde-robinia-palen/", label: "Poteaux sciés en robinier" },
      ],
      ["Extrêmement durable", "le robinier résiste naturellement très bien à l’humidité et à la pourriture."],
    ],
    uses: ["Accès dans une clôture en robinier", "Portillon de jardin à l’aspect net et naturel", "Prairie ou enclos pour animaux", "Aires de jeux et sentiers"],
  },
  "hazelaar-poort": {
    lead: "Nos portillons de jardin en noisetier sont livrés avec de solides poteaux en châtaignier, les ferrures et la fermeture. Vous pouvez donc commencer tout de suite.",
    description:
      "<p>Donnez à votre jardin un aspect chaleureux et authentique. Grâce à sa forme rustique, ce portillon convient à tous les styles de jardin\u00a0: comme fermeture de votre poulailler ou comme passage charmant vers une autre partie du jardin. Il se combine facilement avec nos clôtures en noisetier ou en châtaignier.</p>",
    plus: [
      ["Livré complet", "avec de solides poteaux en châtaignier, les ferrures et la fermeture."],
      ["Fermeture comprise", "pratique et sûr, prêt à l’emploi."],
      ["Prix intéressant", "le portillon de jardin en bois le plus avantageux de notre gamme."],
      ["S’accorde avec chaque clôture", "beau avec une clôture en noisetier comme avec des ganivelles en châtaignier."],
    ],
    uses: ["Accès dans une clôture en noisetier", "Potager ou enclos pour poules", "Jardin avant champêtre", "Passage entre deux parties du jardin"],
  },
  "cleft-field-poorten": {
    lead: "La barrière Cleft & Field en châtaignier est une barrière de prairie pleine de caractère, parfaite pour les jardins champêtres, les prairies et les clôtures naturelles.",
    description: `<p>Ces barrières sont fabriquées en châtaignier européen massif. Elles ont un aspect plus robuste et plus naturel que les barrières anglaises classiques.</p><h3>Châtaignier durable, construction traditionnelle</h3><p>Le cadre solide de 7 cm d’épaisseur est assemblé à tenon et mortaise. Le châtaignier contient beaucoup de tanin\u00a0: il résiste très bien à l’humidité et à la pourriture et n’a besoin d’aucun traitement chimique. Comme le chêne ou le bois dur, il prend une élégante teinte gris argenté, à un prix plus avantageux.</p><h3>Poteaux et ferrures</h3><p>Pour suspendre la barrière, nous conseillons des ${a("/project/eiken-palen/", "poteaux carrés en chêne")}. Les ferrures se commandent à part\u00a0: ${a("/shop/beslag-hang-sluitwerk/", "ferrures pour barrières")}.</p>`,
    plus: [
      ["Cadre robuste de 7 cm", "plus solide et plus naturel qu’une barrière anglaise standard."],
      ["Assemblage à tenon et mortaise", "savoir-faire traditionnel en châtaignier européen massif."],
      ["Largeurs de 90 à 360 cm", "du petit portillon de jardin à la large entrée."],
      ["Plus avantageuse que le chêne ou le bois dur", "tout aussi durable, avec un grisaillement aussi beau, sans traitement."],
    ],
    uses: ["Barrière pour une prairie ou un pré à chevaux", "Allée carrossable ou terrain", "Jardin champêtre, avec une clôture Post & Rail", "Sur des poteaux carrés en chêne avec nos ferrures pour barrières"],
  },
  "hardhouten-veldpoort": {
    lead: "Cette barrière est fabriquée dans des bois durs solides et durables comme le Meranti, le Padouk, l’Afzelia ou l’Iroko. Elle résiste naturellement à l’humidité, aux moisissures et aux insectes.",
    description: `<p>Le bois grisaille naturellement et s’accorde très bien avec une clôture en châtaignier ou en noisetier.</p><p>Vous trouverez ici les ${a("/shop/beslag-hang-sluitwerk/", "ferrures pour barrières")}. Nous conseillons de suspendre la barrière à des ${a("/project/eiken-palen/", "poteaux carrés en chêne")}.</p>`,
    plus: [
      ["Bois dur solide", "Meranti, Padouk, Afzelia ou Iroko\u00a0: résiste naturellement à l’humidité, aux moisissures et aux insectes."],
      ["Large", "2,10 m, 2,40 m ou 3,00 m\u00a0: aussi pour les véhicules."],
      ["Grisaille naturellement", "s’accorde bien avec une clôture en châtaignier ou en noisetier."],
    ],
    uses: ["Entrée ou allée carrossable", "Entrée d’une prairie ou d’un terrain", "Sur des poteaux carrés en chêne avec des ferrures pour barrières"],
  },
  "kastanje-kaderpoort": {
    lead: "Portail à cadre en châtaignier de 150 cm de haut et 168 cm de large. Livré avec les ferrures, la fermeture et les poteaux.",
    description: "<p>Si vous le souhaitez, nous pouvons aussi y monter les lattes (moyennant un supplément).</p>",
    plus: [
      ["Cadre sans lattes", "150 cm de haut et 168 cm de large\u00a0; vous le garnissez vous-même de lattes ou d’un morceau de ganivelle."],
      ["Livré complet", "avec les ferrures, la fermeture et les poteaux."],
      ["Montage des lattes possible", "nous les posons moyennant un supplément."],
    ],
    uses: ["Large passage dans une clôture en châtaignier", "Portail dans le même style que vos ganivelles", "Entrée d’un jardin ou d’une prairie"],
  },
  "kastanje-kaderpoort-geschroefd": {
    lead: "Le cadre de notre portillon vissé en châtaignier, sans lattes\u00a0: dans le même style champêtre que les ganivelles. Les pièces en châtaignier sont solidement vissées.",
    description: FRAME_DESCRIPTION,
    plus: [["Cadre sans lattes", "dans le style des ganivelles en châtaignier\u00a0; vous le garnissez vous-même."], ["Vissé", "les pièces en châtaignier sont solidement fixées avec des vis à bois."], FRAME_POSTS, FRAME_SIZES],
    uses: ["Portail dans une clôture en châtaignier", "À garnir de vos propres lattes ou de grillage", "Potager ou prairie"],
  },
  "kastanje-kaderpoort-premium": {
    lead: "Le cadre de notre portillon premium en châtaignier, sans lattes\u00a0: fabriqué de façon artisanale avec un assemblage à tenon et mortaise, donc extra solide.",
    description: FRAME_DESCRIPTION,
    plus: [["Cadre sans lattes", "dans le style des ganivelles en châtaignier\u00a0; vous le garnissez vous-même."], ["Assemblage à tenon et mortaise", "fabrication artisanale, extra solide."], FRAME_POSTS, FRAME_SIZES],
    uses: ["Large passage dans une clôture en châtaignier", "À garnir de vos propres lattes ou de grillage", "Entrée d’un jardin ou d’une prairie"],
  },
  "beslag-hang-sluitwerk": {
    lead: "Ferrures galvanisées pour portillons de jardin et barrières de prairie\u00a0: charnières, fermetures, un verrou et une tige de sol.",
    description: `<p>Avec nos portillons en châtaignier, en noisetier et en robinier, les ferrures et la fermeture sont comprises. Ici, vous commandez les pièces séparément\u00a0: pour une barrière Cleft &amp; Field ou en bois dur (poteaux et ferrures à part), pour votre propre portail ou en remplacement.</p><h3>Charnières</h3>${spec(
      ["Jeu de charnières pour barrière de prairie", "complet, avec une penture double, deux gonds sur platine, un boulon à œil avec écrous, un étrier et les vis."],
      ["Jeu de charnières pour portillon de jardin", "une penture solide avec gond et boulon."],
    )}<h3>Fermetures et verrous</h3>${spec(
      ["Fermeture à tige pour barrière", "la tige montée sur la barrière tombe d’elle-même dans la gâche à la fermeture."],
      ["Verrou à ressort pour barrière", "tirez la poignée, relâchez et la tige s’enclenche."],
      ["Verrou à bascule pour barrière", "tige de verrou à boule, étrier et crochet, avec les vis."],
      ["Fermeture de portillon à tige", "la gâche se fixe sur le poteau, la tige à boule sur le portillon\u00a0: le portillon se ferme de lui-même."],
      ["Fermeture de portillon à nez", "un verrou coulissant à bouton qui glisse dans la gâche fixée sur le poteau."],
    )}<h3>Tige de sol</h3><p>Une tige en L avec deux guides\u00a0: laissez-la descendre dans le sol et le portail reste ouvert ou fermé, même par grand vent.</p><p>Vous hésitez sur ce qu’il vous faut\u00a0? Écrivez-nous, nous vous aidons volontiers.</p>`,
    plus: [
      ["Tout pour le portail", "charnières, fermetures, verrou et tige de sol."],
      ["Pour portillons de jardin et barrières", "des jeux séparés par type de portail."],
      ["Galvanisées", "résistent aux intempéries."],
      ["Une photo par pièce", "dans la liste de prix, vous voyez tout de suite ce que vous commandez."],
    ],
    uses: ["Barrières Cleft & Field et barrières en bois dur", "Portillons de jardin", "Remplacement de ferrures usées"],
  },

  // ── Piquets et poteaux ─────────────────────────────────────────────────
  palen: {
    lead: "Nos piquets en châtaignier sont le support naturel idéal pour vos clôtures, vos ganivelles et vos portillons.",
    description: `<h3>À combiner avec ganivelles et portillons</h3><p>Pour une clôture complète, nous conseillons de combiner nos piquets avec les ${a("/project/rasterwerk-kastanjehout/", "ganivelles en châtaignier")} et un ${a("/project/franse-poorten/", "portillon en châtaignier")} assortis. Vous obtenez ainsi un ensemble élégant, solide et écologique.</p>`,
    specs: `<h3>Caractéristiques techniques</h3>${spec(["Essence", "châtaignier européen, non traité"], ["Finition", "piquet rond, appointé à la base"], ["Longueurs et diamètres", "de 100 à 300 cm, ø 6-12 cm"], ["Durabilité", "± 10 à 15 ans dans le sol, selon le diamètre et la pose"])}`,
    plus: [
      ["Écorcés et appointés", "ronds, appointés d’un côté\u00a0: faciles à enfoncer dans le sol."],
      ["Notre conseil\u00a0: ø 8-10 cm", "assez solides pour chaque clôture. Les ø 6-8 cm conviennent bien comme jambes de force."],
      ["Une dizaine d’années dans le sol", "pour un piquet de ø 8-10 cm, selon le sol et les conditions."],
      ["Plus longtemps avec un Postsaver", "nous le conseillons toujours\u00a0: il protège le piquet à la limite entre l’air et le sol, là où il pourrit d’abord."],
      ["Châtaignier non traité", "le tanin protège contre la pourriture et les moisissures, sans traitement chimique."],
      ["Beaucoup de dimensions", "de 100 à 300 cm de long, ø 6-8, 8-10 ou 10-12 cm\u00a0; le même bois que les ganivelles en châtaignier."],
      ["Quelle longueur\u00a0?", "clôture de 60 cm → piquets de 1 m\u00a0; 80 cm → 1,20 m\u00a0; 90 ou 100 cm → 1,50 m\u00a0; 120 cm → 1,80 m\u00a0; 150 cm → 2 ou 2,50 m\u00a0; 180 cm → 2,50 m."],
    ],
    uses: [
      "Piquets pour clôture en châtaignier ou en noisetier (ø 8-10 cm)",
      "Jambes de force pour les piquets d’angle et d’extrémité (ø 6-8 cm)",
      "Clôture de prairie pour moutons, chèvres ou poules",
      "Poteaux de portillon (les plus gros diamètres)",
      "Paroi de piquets comme séparation ou élément décoratif",
    ],
  },
  "kastanje-palen-copy": {
    lead: POSTSAVER_LEAD,
    description: `<p>${POSTSAVER_HOW} Sur ces piquets en châtaignier, il est déjà posé.</p><p>Nous posons les Postsavers sur commande, pour que la gaine soit à la bonne hauteur pour chaque commande. Cela peut prendre quelques jours, selon le nombre de commandes en cours.</p>`,
    plus: [
      ["Postsaver déjà posé", "pas besoin de chalumeau\u00a0: prêts à placer."],
      ["Jusqu’à deux fois plus longtemps", "protège le piquet là où il pourrit d’abord\u00a0: la limite entre l’air et le sol."],
      ["Étanche", "une gaine en polyéthylène avec du bitume à l’intérieur, bien serrée autour du piquet."],
      ["Économique à terme", "les piquets doivent être remplacés beaucoup moins vite."],
    ],
    uses: ["Piquets d’angle, d’extrémité et de portillon", "Tous les piquets d’une clôture qui doit durer longtemps", "Sol humide ou lourd"],
  },
  "robinia-palen": {
    lead: "Les piquets en robinier, aussi appelé faux acacia, comptent parmi les bois européens les plus durs. Ils conviennent parfaitement à l’extérieur, même sans traitement.",
    description: `<p>Une solution durable, écologique et esthétique pour les clôtures, les éléments de jeu et les constructions de jardin. À combiner avec une clôture en ${a("/project/rasterwerk-kastanjehout/", "châtaignier")}, en ${a("/project/hazelaarrasterwerk/", "noisetier")} ou en ${a("/project/robinia-rasterwerk/", "robinier")}.</p>`,
    plus: [
      ["Classe de durabilité 1", "25 à 35 ans en contact avec le sol."],
      ["Non traités et écologiques", "issus de forêts européennes gérées de façon responsable."],
      ["Rustiques", "courbure naturelle et nœuds, chaque piquet est différent."],
      ["Plus durables que le châtaignier", "le meilleur choix pour des piquets qui doivent rester longtemps dans le sol."],
    ],
    uses: ["Piquets pour clôture en robinier, en châtaignier ou en noisetier", "Prairies pour chevaux et clôtures de potager", "Plaines et engins de jeux", "Constructions naturelles dans les parcs"],
  },
  "vierkant-gezaagde-robinia-palen": {
    lead: "Vous cherchez des poteaux en bois solides et durables pour votre jardin\u00a0? Le robinier est l’un des bois européens les plus durables (classe de durabilité 1), idéal pour l’extérieur et dans le sol.",
    description: `<p>Nos poteaux sciés en robinier sont une alternative fiable et écologique au bois imprégné ou aux bois tropicaux. Ils se combinent avec une clôture en ${a("/project/rasterwerk-kastanjehout/", "châtaignier")} ou en ${a("/project/robinia-rasterwerk/", "robinier")} et portent parfaitement un ${a("/shop/robinia-poort/", "portillon en robinier")}.</p>`,
    plus: [
      ["Sciés carrés", "7x7 ou 8x8 cm\u00a0: nets et robustes, pour une clôture moderne ou champêtre."],
      ["Classe de durabilité 1", "25 à 30 ans dans le sol, sans traitement."],
      ["Plus dur que le chêne", "solide, stable et résistant à l’humidité, aux insectes et aux moisissures."],
      ["Bois européen", "une alternative écologique au bois dur tropical."],
    ],
    uses: ["Clôtures de jardin et barrières en bois", "Poteaux de soutien pour clôture en châtaignier ou en robinier", "Poteaux pour le portillon en robinier (notre conseil)", "Prairies, potagers et vergers"],
  },
  "halfronde-palen": {
    lead: "Nos piquets demi-ronds en châtaignier forment une base robuste et naturelle pour toutes sortes de clôtures. Leur face arrière plate facilite le montage, la face visible garde l’aspect authentique du châtaignier.",
    description: `<p>Combinez-les avec nos ${a("/project/rasterwerk-kastanjehout/", "ganivelles")} ou nos ${a("/project/kastanjepalen/", "piquets ronds en châtaignier")} pour les points intermédiaires et les angles.</p>`,
    specs: `<h3>Caractéristiques techniques</h3>${spec(["Essence", "châtaignier européen, non traité"], ["Finition", "demi-rond (plat d’un côté), sans pointe"], ["Durabilité", "± 10 à 15 ans en contact avec le sol, selon le diamètre et la pose"], ["Usage", "montage de ganivelles, clôtures et projets de jardin"])}`,
    plus: [
      ["Face arrière plate", "facile à fixer de façon stable contre un mur ou en ligne droite."],
      ["Face avant ronde", "du côté visible, vous gardez le vrai aspect du châtaignier."],
      ["Châtaignier non traité", "protégé naturellement contre la pourriture et les moisissures."],
    ],
    uses: ["Montage de panneaux tressés et de palissades", "Clôture contre un mur ou une construction existante", "Projets de jardin décoratifs"],
  },
  "eiken-palen": {
    lead: "Ces poteaux en chêne durables, d’une durée de vie de 15 à 25 ans, sont idéaux comme poteaux de portail ou comme soutien entre des panneaux tressés.",
    description: `<p>Ils conviennent aux ${a("/project/cleft-field-veldpoorten/", "barrières Cleft &amp; Field")}, aux ${a("/project/franse-poorten/", "portillons premium en châtaignier")} et aux ${a("/shop/hardhouten-veldpoort/", "barrières en bois dur")}.</p><p>Nous les proposons en différentes longueurs et épaisseurs. Besoin d’une dimension précise\u00a0? Demandez-nous un devis sur mesure.</p>`,
    plus: [
      ["Carrés et lourds", "de 10x10 à 15x15 cm, 200 ou 250 cm de long\u00a0: assez solides pour de lourds portails."],
      ["Classe de durabilité 2", "15 à 25 ans de durée de vie."],
      ["Certifiés FSC® et PEFC", "issus de forêts gérées durablement."],
      ["Aussi avec Postsaver", "sur demande, nous posons un Postsaver."],
    ],
    uses: ["Poteaux pour barrières Cleft & Field et barrières de prairie", "Poteaux pour portillons en châtaignier", "Poteaux de soutien entre des panneaux tressés"],
  },
  "kastanje-paal-met-postsaver": {
    lead: POSTSAVER_LEAD,
    description: `<p>${POSTSAVER_HOW} Avec un chalumeau, le bitume fond et la gaine thermoplastique se rétracte bien serrée autour du poteau.</p><p>Vous préférez ne pas le faire vous-même\u00a0? Commandez nos ${a("/shop/kastanje-palen-copy/", "piquets en châtaignier avec Postsaver")} déjà posé.</p>`,
    plus: [
      ["Jusqu’à deux fois plus longtemps", "protège les poteaux en bois à l’endroit le plus fragile, la limite entre l’air et le sol."],
      ["À poser soi-même", "avec un chalumeau, la gaine se rétracte autour du poteau."],
      ["Par diamètre", "pour poteaux ronds de ø 6-8, 8-10 et 10-12 cm, ou en rouleau Wrap & Tack de 5 m pour toutes les dimensions."],
      ["Étanche", "couche extérieure en polyéthylène avec du bitume à l’intérieur."],
    ],
    uses: ["Protéger de nouveaux poteaux en châtaignier, en robinier ou en chêne", "Poteaux de portail et d’angle qui doivent durer longtemps", "Poteaux dans un sol humide"],
  },
  "paalhouder-met-punt-rond": {
    lead: "Ce support rond à enfoncer est la solution idéale pour fixer des poteaux ronds dans le sol de façon solide et durable.",
    description:
      "<p>Il est en acier galvanisé à chaud, avec une épaisseur de paroi de 2 à 2,5 mm. En laissant le poteau légèrement au-dessus du fond du support, vous évitez la pourriture et prolongez sa durée de vie. Surtout pratique dans un sol mou ou humide, ou si vous devez placer des poteaux temporairement.</p>",
    plus: [
      ["Le poteau reste hors du sol", "pas de contact avec la terre humide, donc pas de pourriture."],
      ["Galvanisé à chaud", "paroi de 2 à 2,5 mm, résistant à la rouille."],
      ["Quatre dimensions", "pour poteaux ronds de ø 81 à 101 mm."],
    ],
    uses: ["Sol mou ou humide", "Poteaux temporaires", "Poteaux qui doivent durer longtemps"],
  },

  // ── Panneaux et bacs ───────────────────────────────────────────────────
  "hazelaar-vlechtscherm-hasseltre": {
    lead: "Donnez à votre jardin un aspect rustique et naturel avec nos panneaux en noisetier faits à la main, composés de fines lattes de noisetier vissées sur des montants verticaux.",
    description: `<p>Les panneaux ne sont pas traités et se fixent facilement à des ${a("/project/kastanjepalen/", "piquets ronds en châtaignier")} ou à des ${a("/project/eiken-palen/", "poteaux carrés en chêne")}. Ils conviennent à chaque jardin, du classique au moderne.</p>`,
    plus: [
      ["Faits à la main et vissés", "fines lattes de noisetier vissées sur des montants verticaux\u00a0: solides et réguliers."],
      ["Deux hauteurs", "150 ou 180 cm, en 150 ou 180 cm de large."],
      ["Non traités", "naturels et écologiques."],
      ["Faciles à fixer", "à des piquets ronds en châtaignier ou à des poteaux carrés en chêne."],
    ],
    uses: ["Séparation entre deux jardins", "Abri autour d’une terrasse ou d’un coin salon", "Cacher un compost, des poubelles ou un abri"],
  },
  "hazelaar-scherm-trepanel": {
    lead: "Un panneau de jardin tressé en noisetier donne à votre jardin ou à votre terrasse un aspect unique et naturel. Chaque panneau est tressé à la main avec de robustes branches de noisetier.",
    description: `<p>Disponible en deux hauteurs\u00a0: 1,50 m ou 1,80 m. À fixer solidement à des ${a("/project/kastanjepalen/", "piquets en châtaignier")} ou à des ${a("/project/eiken-palen/", "poteaux en chêne")}.</p>`,
    plus: [
      ["Vraiment tressé", "de robustes branches de noisetier tressées à la main\u00a0: chaque panneau est unique."],
      ["Deux hauteurs", "150 ou 180 cm, 180 cm de large."],
      ["Matériau naturel", "noisetier non traité, idéal pour les jardiniers soucieux de l’environnement."],
      ["Facile à fixer", "à des piquets en châtaignier, à des poteaux en chêne ou à des poteaux d’un autre matériau."],
    ],
    uses: ["Séparation champêtre au jardin ou sur la terrasse", "Abri autour d’un coin salon", "Cacher un compost, des poubelles ou un abri"],
  },
  "hazelaar-vlechtscherm-80cm-hoog-x-150cm-breed": {
    lead: "Un panneau bas en noisetier fait à la main, de 80 cm de haut et 150 cm de large\u00a0: pour délimiter sans boucher la vue.",
    plus: [
      ["Panneau bas", "80 cm de haut et 150 cm de large\u00a0: délimiter sans boucher la vue."],
      ["Noisetier fait à la main", "la même exécution que les panneaux Hasseltre."],
      ["Dernières pièces", "encore quelques-unes en stock."],
    ],
    uses: ["Délimitation d’un potager ou d’un parterre", "Séparation basse autour d’une terrasse", "Bordure de massifs"],
  },
  "tuinbakken-hazelaar": {
    lead: "Ce bac potager tressé en noisetier est à la fois charmant et pratique. Avec son cadre solide, ses montants épais et sa toile de fond comprise, il offre une belle place à vos plantes et à vos herbes.",
    description: `<p>Le bac surélevé et la toile de fond créent un bon environnement de croissance. Il s’accorde bien avec d’autres éléments de jardin en bois, comme un ${a("/project/hazelaar-poorten/", "portillon en noisetier")}.</p>`,
    plus: [
      ["Tout compris", "toile de fond, vis et instructions\u00a0: vite monté."],
      ["Cadre solide", "montants épais et paroi tressée en noisetier."],
      ["Surélevé", "50 ou 60 cm de haut\u00a0: jardiner sans trop se baisser."],
      ["Quatre dimensions", "de 70x70 à 120x120 cm."],
    ],
    uses: ["Potager en hauteur", "Herbes aromatiques près de la cuisine", "Fleurs sur la terrasse ou au jardin"],
  },
  "plantenbak-cortenstaal": {
    lead: "Ce bac à plantes en acier corten attire le regard dans chaque jardin, sur chaque terrasse ou patio. Sa surface chaude couleur rouille contraste magnifiquement avec le vert de vos plantes.",
    description:
      "<p>L’acier corten forme sous l’effet des intempéries une couche de rouille protectrice, qui ne s’écaille pas et ne demande aucun entretien pendant des années. Livré à plat, le bac est facile à transporter et à monter.</p>",
    specs: `<h3>Caractéristiques techniques</h3>${spec(["Matériau", "acier corten de 2 mm (non traité)"], ["Livraison", "5 panneaux séparés + kit de fixation"], ["Fixation", "équerres d’angle et vis inoxydables comprises"], ["Emballage", "à plat, dans une seule boîte"], ["Forme", "rectangulaire ou carrée, selon le modèle"])}`,
    plus: [
      ["Sans entretien", "la couche de rouille protège l’acier et ne s’écaille jamais."],
      ["Résiste aux intempéries", "acier corten de 2 mm, résistant au gel, à la pluie et au vent."],
      ["Facile à monter", "5 panneaux avec équerres et vis inoxydables dans une seule boîte."],
      ["Cinq dimensions", "carré ou rectangulaire, de 40 à 120 cm."],
    ],
    uses: ["Terrasse ou patio", "Jardin avant ou allée", "Arbustes et petits arbres", "Jardin moderne ou industriel"],
  },
  "lariks-planken-delen": {
    lead: "Les planches de mélèze non délignées plaisent à ceux qui aiment un aspect robuste et naturel avec un excellent rapport qualité-prix.",
    description:
      "<h3>Que sont des planches non délignées\u00a0?</h3><p>Ce sont des planches dont les bords naturels et arrondis sont conservés. Elles gardent la forme du tronc, pour un aspect rustique et artisanal.</p><p>Le mélèze a une couleur brun-rouge chaleureuse et un veinage vivant. Avec le temps, il prend naturellement une élégante teinte gris argenté. Pour garder la couleur d’origine, traitez le bois avec une huile ou une lasure adaptée.</p>",
    specs: `<h3>Caractéristiques techniques</h3>${spec(["Essence", "mélèze européen"], ["Finition", "brut, non raboté"], ["Largeur", "±20 cm"], ["Épaisseur", "±22 mm"], ["Classe de durabilité", "3–4 (non traité)"])}`,
    tips: "<p><strong>Conseil de Natuurhout\u00a0:</strong> pour masquer un raccord, vous pouvez utiliser une planche posée à la verticale.</p>",
    plus: [
      ["Bord naturel", "avec le bord arrondi du tronc\u00a0: rustique et artisanal."],
      ["Abordable", "une alternative avantageuse au bois dur."],
      ["Couleur chaude", "brun-rouge, grisaille plus tard en gris argenté."],
      ["Quatre longueurs", "de 2 à 5 m, env. 20 cm de large et 22 mm d’épaisseur."],
    ],
    uses: ["Bardage de façade (vertical ou horizontal)", "Parois de jardin et palissades", "Abris de jardin, dépendances et carports", "Constructions champêtres"],
  },

  // ── Grillage ───────────────────────────────────────────────────────────
  "schapengaas-nexum-basic": {
    lead: "La solution idéale pour clôturer des prairies et des enclos. Le grillage à moutons Nexum Basic allie facilité d’emploi, solidité et prix intéressant.",
    description: "<p>Grâce à sa finition galvanisée, il est bien protégé contre la rouille et l’usure et dure des années, même en usage intensif par tous les temps.</p>",
    specs: `<h3>Caractéristiques</h3>${spec(["Fil supérieur et inférieur", "2,3 mm"], ["Fils horizontaux et verticaux", "1,8 mm"], ["Résistance à la traction", "700–900 N/mm²"], ["Couche de zinc", "45 g/m²"], ["Normes européennes", EN], ["Longueur", "50 m"])}`,
    tips: `<p>${MESH_COMBINE}</p>`,
    plus: [
      ["Prix intéressant", "abordable pour de grandes prairies."],
      ["Facile à manier", "fil souple (2,3 / 1,8 mm), simple à poser."],
      ["Rouleau de 50 m", "80, 100 ou 120 cm de haut."],
    ],
    uses: ["Clôture de prairies", "Moutons, chèvres et petit bétail", "Jardins champêtres"],
  },
  "schapengaas-nexum-licht": {
    lead: "La solution idéale pour clôturer en toute sécurité des prairies et des enclos. Le grillage à moutons Nexum Léger offre une excellente combinaison de solidité, de durabilité et de prix.",
    description: "<p>Grâce à sa galvanisation de qualité, il résiste aux intempéries et à la corrosion\u00a0: idéal pour les professionnels comme pour les bricoleurs.</p>",
    specs: `<h3>Caractéristiques</h3>${spec(["Fil supérieur et inférieur", "2,4 mm"], ["Fils horizontaux et verticaux", "1,9 mm"], ["Résistance à la traction", "700–900 N/mm²"], ["Couche de zinc", "245 g/m²"], ["Normes européennes", EN], ["Longueur", "50 m"])}`,
    tips: `<p>${MESH_COMBINE}</p>`,
    plus: [
      ["Épaisse couche de zinc", "245 g/m², pour une longue durée de vie."],
      ["Bon rapport qualité-prix", "fil de 2,4 / 1,9 mm, solide et simple à poser."],
      ["Rouleau de 50 m", "80, 100 ou 120 cm de haut."],
      ["Alternative au plastique", "une clôture plus écologique."],
    ],
    uses: ["Prairie pour moutons ou chèvres", "Petit bétail", "Agriculture et horticulture", "Avec des piquets en châtaignier ou en robinier"],
  },
  "schapengaas-nexum-zwaar": {
    lead: "Le meilleur choix pour clôturer des prairies de façon efficace et durable. Le grillage à moutons Nexum Lourd allie une construction robuste à une galvanisation de haute qualité.",
    description: "<p>Idéal pour les moutons, les chèvres ou le petit bétail en prairie ouverte et en usage intensif. Choisissez la hauteur selon le terrain et la taille des animaux.</p>",
    specs: `<h3>Caractéristiques</h3>${spec(["Fil supérieur et inférieur", "3,7 mm"], ["Fils horizontaux et verticaux", "3,0 mm"], ["Résistance à la traction des fils horizontaux", "700–900 N/mm²"], ["Couche de zinc", "env. 255 g/m²"], ["Normes européennes", EN], ["Longueur", "50 m"])}`,
    tips: `<p>À combiner avec de lourds poteaux ronds ou carrés (${a("/project/kastanjepalen/", "châtaignier")}, ${a("/project/eiken-palen/", "chêne")}, ${a("/project/robinia-palen/", "robinier")}) pour une stabilité maximale.</p>`,
    plus: [
      ["Notre grillage le plus lourd", "fils supérieur et inférieur de 3,7 mm, fils intermédiaires de 3,0 mm."],
      ["Épaisse couche de zinc", "env. 255 g/m², pour les zones humides ou ouvertes."],
      ["Rouleau de 50 m", "80 à 140 cm de haut, selon les normes européennes."],
    ],
    uses: ["Moutons, chèvres et petit bétail en usage intensif", "Prairies ouvertes", "Avec de lourds poteaux en châtaignier, en chêne ou en robinier"],
  },
  "nexum-x": {
    lead: "Ce grillage à moutons de qualité, avec son nœud X robuste, est idéal pour une clôture solide et durable pour les moutons et d’autres animaux.",
    description:
      "<p>Le nœud X relie solidement les fils horizontaux et verticaux\u00a0: la clôture reste stable, même après un long usage. La structure lisse ménage la peau et le pelage et réduit le risque de blessure.</p>",
    specs: `<h3>Caractéristiques</h3>${spec(["Diamètre du fil", "2,5 mm"], ["Résistance à la traction", "1100–1300 N/mm²"], ["Couche de zinc", "245 g/m²"], ["Normes européennes", EN])}`,
    plus: [
      ["Nœud X solide", "les fils horizontaux et verticaux restent bien reliés."],
      ["Fil résistant", "2,5 mm, avec une résistance à la traction de 1100–1300 N/mm²."],
      ["Fortement galvanisé", "245 g/m² de zinc contre la rouille."],
      ["Respectueux des animaux", "lisse, doux pour la peau et le pelage\u00a0; selon les normes EN."],
    ],
    uses: ["Moutons et autre bétail", "Prairies et agriculture", "Avec des piquets en châtaignier ou en robinier"],
  },
  "schapengaas-fx": {
    lead: "Le grillage à nœuds FX est le choix par excellence si vous cherchez une clôture robuste, durable et sûre. Il convient très bien aux chevaux, aux bovins, aux moutons et au gibier.",
    description: "<p>Grâce au nœud FX, les fils horizontaux et verticaux restent solidement reliés, même sous une forte charge ou au contact des animaux.</p>",
    specs: `<h3>Caractéristiques</h3>${spec(["Épaisseur du fil", "2,5 mm"], ["Fils", "horizontaux et verticaux continus avec nœuds FX individuels"], ["Revêtement", "Crapal®2 (zinc + aluminium), durée de vie deux fois plus longue que l’acier galvanisé classique"], ["Norme européenne", "EN 10223-5"], ["Maille", "7,5 cm ou 15 cm"], ["Longueur", "50 m"])}`,
    tips: "<p>À combiner avec des piquets en châtaignier ou en bois dur pour une finition naturelle.</p>",
    plus: [
      ["Nœud FX", "solide et stable, même sous une forte charge."],
      ["Revêtement Crapal®2", "zinc et aluminium\u00a0: dure deux fois plus longtemps que le galvanisé classique."],
      ["Fil de 2,5 mm", "maille de 7,5 ou 15 cm, rouleau de 50 m."],
      ["Respectueux des animaux", "pas de bords coupants, selon EN 10223-5."],
    ],
    uses: ["Prairies pour chevaux", "Bovins et moutons", "Clôture contre le gibier", "Grandes prairies"],
  },
  kippengaas: {
    lead: "Ce grillage à poules galvanisé de 50 cm de haut est une solution pratique pour construire un enclos, protéger le jardin ou poser une clôture légère. Il est livré en rouleau de 25 mètres.",
    description:
      "<p>Le grillage à mailles hexagonales est en acier galvanisé et résiste bien à la rouille et aux intempéries. Souple, il est facile à poser et à couper sur mesure. D’autres hauteurs ou longueurs sont possibles\u00a0: écrivez-nous.</p>",
    plus: [
      ["Mailles hexagonales galvanisées", "résiste bien à la rouille et aux intempéries."],
      ["Rouleau de 25 m, 50 cm de haut", "autres hauteurs ou longueurs sur demande."],
      ["Facile à travailler", "souple et simple à couper sur mesure."],
    ],
    uses: ["Enclos pour poules ou clapier", "Protection du potager", "Protection des plantes contre les animaux", "Clôture légère"],
  },

  // ── Matériel de pose ───────────────────────────────────────────────────
  houtschroeven: {
    lead: "Vis à pointe autoperceuse, spécialement pour le bois. Idéales pour visser les lattes de la clôture sur les piquets. 200 vis par boîte, embout TX-20 compris.",
    plus: [
      ["Pointe autoperceuse", "spécialement pour le bois."],
      ["200 par boîte", "avec embout TX-20."],
      ["Pour l’extérieur", "Ultimate ou Shield Outdoor."],
    ],
    uses: ["Visser les lattes de la clôture sur les piquets", "Fixer des panneaux tressés à des poteaux", "Constructions extérieures en bois"],
  },
  "hekwerk-draadverbinders": {
    lead: "Ces raccords en inox de qualité relient solidement le fil de fer de deux rouleaux de ganivelles en châtaignier.",
    description: "<p>Ils sont spécialement conçus pour raccorder facilement les rangées de fil, pour que votre clôture se prolonge sans interruption. L’inox résiste extrêmement bien à la pluie et à l’humidité.</p>",
    tips: `<h3>Mode d’emploi</h3>${ul(
      "Glissez les extrémités des fils des deux clôtures par les côtés jusqu’au milieu du raccord (deux vis de réglage par fil/côté).",
      "Serrez ensuite le tout avec la clé Allen fournie pour une liaison stable et sûre.",
    )}`,
    plus: [
      ["Inox", "inoxydable et sans entretien, aussi sous la pluie et dans l’humidité."],
      ["Vite fixé", "deux vis de réglage par fil, clé Allen fournie."],
      ["Sans raccord visible", "deux rouleaux se prolongent parfaitement."],
    ],
    uses: ["Relier deux rouleaux de ganivelles en châtaignier", "Raccourcir une clôture sur mesure et la relier à nouveau"],
  },
  "tuin-voorhamer": {
    lead: "Pour bien placer des piquets en châtaignier, le bon outil est essentiel. Nos masses en bois et en caoutchouc sont conçues pour enfoncer des piquets en bois sans abîmer le bois.",
    description: "<p>La tête du piquet reste intacte et la clôture garde sa durée de vie maximale. Un bon investissement pour les professionnels comme pour les bricoleurs.</p>",
    plus: [
      ["Ménage la tête du piquet", "tête en bois ou en caoutchouc\u00a0: le piquet ne se fend pas."],
      ["Conçue pour les piquets en bois", "enfoncer en toute sécurité et efficacement."],
      ["Aussi en location", "la masse en caoutchouc\u00a0: 60\u00a0€, soit 10\u00a0€ de location et 50\u00a0€ de caution que vous récupérez."],
    ],
    uses: ["Enfoncer des piquets en châtaignier et en robinier", "Poser une clôture", "Projet unique\u00a0? Louez-la"],
  },
  grondboor: {
    lead: "Une tarière solide pour creuser des trous pour des piquets en bois comme le châtaignier et le robinier\u00a0: les piquets sont posés plus vite et tiennent mieux. Choisissez ci-dessous la tarière qu’il vous faut.",
    description: `<h3>Tarière ø7,5 ou ø9 cm</h3>${spec(["Longueur", "1250 mm, pour des trous profonds sans grand effort"], ["Diamètre", "75 mm ou 90 mm"], ["Épaisseur de la pointe", "4 mm, tranchante et efficace dans différents sols"], ["Largeur de la poignée", "350 mm, pour une prise confortable"], ["Couleur", "vert, revêtement par poudre (RAL 6005), protégé contre la corrosion et l’usure"])}<h3>Tarière hélicoïdale ø8 cm</h3>${spec(["Longueur totale", "107 cm, pour travailler de façon ergonomique"], ["Longueur de la tête", "32 cm, remonte la terre en une fois"], ["Largeur de la poignée", "60 cm, prise large"], ["Épaisseur des tubes", "2,5 cm, pour une construction solide"], ["Matériau", "acier solide, convient aux sols durs"])}<h3>Location</h3><p>Projet unique\u00a0? Louez la tarière (ø7,5 ou ø9 cm)\u00a0: vous payez 60\u00a0€, soit 10\u00a0€ de location et 50\u00a0€ de caution. La caution vous est rendue au retour de la tarière.</p>`,
    plus: [
      ["Choisissez votre tarière", "ø7,5 ou ø9 cm (1250 mm de long), ou tarière hélicoïdale ø8 cm."],
      ["Des trous bien ajustés", "pour piquets ronds\u00a0: ils sont posés plus vite et tiennent mieux."],
      ["Tarière hélicoïdale", "la tête de 32 cm remonte la terre en une fois."],
      ["Aussi en location", "60\u00a0€\u00a0: 10\u00a0€ de location et 50\u00a0€ de caution que vous récupérez."],
    ],
    uses: ["Trous pour piquets en châtaignier ou en robinier", "Trous profonds pour poteaux de portail", "Piquets dans un sol dur ou caillouteux", "Projet unique\u00a0? Louez-la"],
  },
  snelbeton: {
    lead: "Béton rapide pour bien fixer les piquets et les poteaux de portail\u00a0: webercel easy de Weber, en sac de 25 kg (gris).",
    specs: `<h3>Caractéristiques</h3>${ul("Pas besoin de le mélanger au préalable", "Prise rapide, même à basse température", "Température d’utilisation\u00a0: de 5 à 30\u00a0°C", "Sac de 25 kg, gris")}`,
    tips: "<h3>Utilisation</h3><p>Idéal pour les poteaux de portail, les piquets d’angle et les piquets qui doivent être extra stables. Suivez le mode d’emploi sur le sac.</p>",
    plus: [
      ["Sans mélange préalable", "pas besoin de le mélanger d’abord\u00a0: vite prêt."],
      ["Durcit vite", "même à basse température (de 5 à 30\u00a0°C)."],
      ["Sac de 25 kg", "webercel easy de Weber."],
    ],
    uses: ["Poteaux de portail", "Piquets d’angle et d’extrémité", "Piquets qui doivent être extra stables"],
  },
};
