import { load } from "cheerio/slim";
import { getProduct } from "@/lib/catalog";
import { categories } from "@/lib/categories";
import { CARD_PHOTOS } from "@/lib/extra-photos";
import { getLegacyPageByPath, legacyPages, type LegacyPage } from "@/lib/legacy";

/*
 * Customer projects (the WordPress /project/ realisation pages) by the
 * product they show, so a product page can end with real examples. Mapped
 * by hand from each project's title and description.
 */

export type Kind = "hekwerk" | "robinia" | "hazelaar" | "vlechtschermen" | "maatwerk-poort" | "premium-poort" | "cleft-field" | "post-rail" | "lariks" | "eiken" | "halfrond";

export type ProjectPhoto = { src: string; alt: string; width: number; height: number };

/**
 * Projects added after the WordPress site, with Natuurhout's own photos
 * (public/fotos/realisaties/). Each has a page at /realisaties/<slug>/.
 */
export type NewProject = {
  slug: string;
  title: string;
  /** One-line summary (cards, meta description). */
  summary: string;
  description: string[];
  /** The product pages the project shows. */
  products: { href: string; label: string }[];
  photos: ProjectPhoto[];
  /** Optional film of the job (public/video/), shown under the photos. */
  video?: { src: string; poster: string; title: string; width: number; height: number; uploadDate: string; seconds: number };
};

const lievegem = (n: number, alt: string, portrait = false): ProjectPhoto => ({
  src: `/fotos/realisaties/lievegem-robinia-${n}.jpg`,
  alt,
  width: portrait ? 1125 : 1500,
  height: portrait ? 1500 : 1125,
});

const zele = (n: number, alt: string, square = false): ProjectPhoto => ({
  src: `/fotos/realisaties/zele-hazelaar-${n}.jpg`,
  alt,
  width: square ? 1500 : 1600,
  height: square ? 1500 : 1200,
});

const overmere = (n: number, alt: string, width: number, height: number): ProjectPhoto => ({
  src: `/fotos/realisaties/overmere-poorten-${n}.jpg`,
  alt,
  width,
  height,
});

const menen = (n: number, alt: string, portrait = false): ProjectPhoto => ({
  src: `/fotos/realisaties/menen-${n}.jpg`,
  alt,
  width: portrait ? 1200 : 1600,
  height: portrait ? 1600 : 1200,
});

const denderleeuw = (n: number, alt: string, large = false): ProjectPhoto => ({
  src: `/fotos/realisaties/denderleeuw-${n}.jpg`,
  alt,
  width: large ? 1600 : 1500,
  height: large ? 1200 : 1125,
});

const mariakerke = (n: number, alt: string, large = false): ProjectPhoto => ({
  src: `/fotos/realisaties/mariakerke-${n}.jpg`,
  alt,
  width: large ? 1600 : 1500,
  height: large ? 1200 : 1125,
});

const ninove = (name: string, alt: string, width: number, height: number): ProjectPhoto => ({
  src: `/fotos/realisaties/ninove-kastanje-hekwerk-${name}.jpg`,
  alt,
  width,
  height,
});

const aalst = (name: string, alt: string, landscape = false): ProjectPhoto => ({
  src: `/fotos/realisaties/aalst-kastanje-hekwerk-${name}.jpg`,
  alt,
  width: landscape ? 1600 : 1200,
  height: landscape ? 1200 : 1600,
});

const wachtebeke = (name: string, alt: string, landscape = false): ProjectPhoto => ({
  src: `/fotos/realisaties/wachtebeke-maatwerkpoort-${name}.jpg`,
  alt,
  width: landscape ? 1600 : 1200,
  height: landscape ? 1200 : 1600,
});

const lokeren = (name: string, alt: string, width: number, height: number): ProjectPhoto => ({
  src: `/fotos/realisaties/lokeren-robinia-poorten-${name}.jpg`,
  alt,
  width,
  height,
});

const beveren = (name: string, alt: string, landscape = false): ProjectPhoto => ({
  src: `/fotos/realisaties/beveren-cleft-field-poorten-${name}.jpg`,
  alt,
  width: landscape ? 1600 : 1200,
  height: landscape ? 1200 : 1600,
});

const sintNiklaas = (name: string, alt: string, width = 1600, height = 1200): ProjectPhoto => ({
  src: `/fotos/realisaties/sint-niklaas-kastanje-hekwerk-poorten-${name}.jpg`,
  alt,
  width,
  height,
});

const lariksSgw = (name: string, alt: string): ProjectPhoto => ({
  src: `/fotos/realisaties/sint-gillis-waas-lariks-poort-wand-${name}.jpg`,
  alt,
  width: 1200,
  height: 1600,
});

const drongen = (name: string, alt: string, landscape = false): ProjectPhoto => ({
  src: `/fotos/realisaties/drongen-kastanje-hekwerk-180-premium-poort-${name}.jpg`,
  alt,
  width: landscape ? 1600 : 1200,
  height: landscape ? 1200 : 1600,
});

const kippen = (name: string, alt: string, landscape = false): ProjectPhoto => ({
  src: `/fotos/realisaties/post-rail-kippengaas-premium-poorten-${name}.jpg`,
  alt,
  width: landscape ? 1600 : 1200,
  height: landscape ? 1200 : 1600,
});

// Newest first.
export const NEW_PROJECTS: NewProject[] = [
  {
    slug: "sint-gillis-waas-lariks-poort-wand",
    title: "Project Sint-Gillis-Waas – Poort en wand in lariks schaaldelen",
    summary: "Een poort en een vaste wand in lariks schaaldelen naast de schuur, geplaatst door Natuurhout in Sint-Gillis-Waas.",
    description: [
      "In Sint-Gillis-Waas sloten we de doorgangen naast de schuur af met lariks schaaldelen. Aan de ene kant van de schuur moet niemand langs: daar plaatsten we een vaste wand, een soort houten muur die volledig dicht is en vaststaat.",
      "Aan de andere kant kwam een poort in dezelfde lariks schaaldelen. Ronde kastanje liggers en schoren aan de binnenkant houden de poort recht, en zware verzinkte scharnieren dragen haar. De poort hangt aan een eiken paal die we tegen de gevel van de schuur hebben vastgezet.",
      "Lariks schaaldelen hebben nog hun natuurlijke rand, wat de wand en de poort een ruw, landelijk uitzicht geeft. Het hout is van nature duurzaam en vergrijst mooi met de jaren.",
    ],
    products: [
      { href: "/project/lariks-schaal-delen-2/", label: "Lariks schaaldelen" },
      { href: "/project/eiken-palen/", label: "Eiken palen" },
      { href: "/project/kastanjepalen/", label: "Kastanje palen (liggers en schoren)" },
      { href: "/shop/beslag-hang-sluitwerk/", label: "Hang- en sluitwerk" },
    ],
    photos: [
      lariksSgw("01-poort", "Poort in lariks schaaldelen met kastanje liggers en schoren, aan zware verzinkte scharnieren"),
      lariksSgw("02-poort-buitenkant", "De poort in lariks schaaldelen van buiten, met de natuurlijke rand van het hout"),
      lariksSgw("03-wand", "De vaste wand in lariks schaaldelen naast de schuur"),
      lariksSgw("04-wand-achterkant", "De wand in lariks schaaldelen van achteren, met kastanje liggers en een schuine schoor"),
      lariksSgw("05-plaatsing-paal", "Tijdens de plaatsing: de eiken paal wordt tegen de gevel van de schuur vastgezet"),
      lariksSgw("06-voor", "Voor de plaatsing: de open doorgang naast de schuur"),
    ],
  },
  {
    slug: "drongen-kastanje-hekwerk-180-premium-poort",
    title: "Project Drongen – Kastanje hekwerk 1,80 m met premium poort",
    summary: "Kastanje hekwerk van 1,80 m hoog met een kastanje premium poort, gesteund door schuine schoorpalen, geplaatst door Natuurhout in Drongen.",
    description: [
      "In Drongen plaatsten we langs het terras een kastanje hekwerk van 1,80 m hoog. Zo'n hoog hekwerk geeft privacy, maar laat toch licht en lucht door en past mooi bij de tuin.",
      "In het hekwerk kwam een kastanje premium poort in dezelfde hoogte, met een schuine schoor die de poort recht houdt. Ze hangt aan stevige poortpalen, zodat ze vlot open en dicht gaat.",
      "Een hekwerk van 1,80 m vangt veel wind. Daarom zetten we schuine schoorpalen tegen het hekwerk en de hoek- en eindpalen: zo blijft alles strak en recht staan, ook na een stevige storm.",
    ],
    products: [
      { href: "/shop/kastanje-hekwerk-1-50m/", label: "Kastanje hekwerk 1,80 m (7/8 cm)" },
      { href: "/project/franse-poorten/", label: "Kastanje premium poort" },
      { href: "/project/kastanjepalen/", label: "Kastanje palen (ook als schuine schoorpalen)" },
      { href: "/shop/beslag-hang-sluitwerk/", label: "Hang- en sluitwerk" },
    ],
    photos: [
      drongen("01-overzicht", "Kastanje hekwerk van 1,80 m met kastanje premium poort langs het terras in Drongen", true),
      drongen("02-poort-schoorpalen", "Het hekwerk met de premium poort links en de schuine schoorpalen die het hekwerk recht houden", true),
      drongen("03-zijaanzicht", "Het kastanje hekwerk van 1,80 m van opzij, naast de achterdeur"),
      drongen("04-poort", "De kastanje premium poort van 1,80 m, met schuine schoor"),
      drongen("05-hekwerk-dichtbij", "Het kastanje hekwerk van dichtbij, met de palen en de draden"),
    ],
  },
  {
    slug: "sint-gillis-waas-post-rail-kippengaas-premium-poorten",
    title: "Project Sint-Gillis-Waas – Post & Rail met kippengaas en premium poorten",
    summary: "Post & Rail met kippengaas om de kippen binnen te houden, en kastanje premium poorten van 120 cm aan eiken palen, geplaatst door Natuurhout in Sint-Gillis-Waas.",
    description: [
      "In Sint-Gillis-Waas vervingen we de oude, versleten kippenren door een nieuwe afsluiting in Post & Rail. De zware palen met gekloofde liggers geven een stevige, landelijke afsluiting die mooi past bij de tuin.",
      "Tegen de Post & Rail spanden we kippengaas, tot tegen de grond. Zo blijven de kippen binnen, terwijl je door het open gaas nog altijd de tuin ziet.",
      "In de afsluiting kwamen kastanje premium poorten van 120 cm. Ze hangen aan stevige eiken palen, zodat ze recht blijven hangen en vlot open en dicht gaan.",
    ],
    products: [
      { href: "/project/post-rail-2/", label: "Post & Rail" },
      { href: "/project/franse-poorten/", label: "Kastanje premium poorten 120 cm" },
      { href: "/project/eiken-palen/", label: "Eiken palen" },
      { href: "/shop/kippengaas/", label: "Kippengaas" },
    ],
    photos: [
      kippen("01-overzicht", "Post & Rail met kippengaas en twee kastanje premium poorten rond de kippenren", true),
      kippen("02-poort-post-rail", "Kastanje premium poort van 120 cm aan een eiken paal, naast de Post & Rail met kippengaas", true),
      kippen("03-poort-voorkant", "De kastanje premium poort van voren, tussen twee eiken palen"),
      kippen("04-poort-zijkant", "Kastanje premium poort van opzij, met de schoor en de eiken poortpaal"),
      kippen("05-kippengaas", "Kippengaas gespannen tegen de liggers van de Post & Rail, tot tegen de grond"),
      kippen("06-plaatsing", "Tijdens de plaatsing: de Post & Rail en de poortpalen worden gezet"),
      kippen("07-voor", "Voor de plaatsing: het oude, versleten hekwerk rond de kippenren", true),
      kippen("08-voor-afbraak", "Voor de plaatsing: het oude hekwerk wordt afgebroken", true),
      kippen("09-roodborstje", "Een roodborstje kwam meekijken tijdens de werken"),
    ],
  },
  {
    slug: "sint-niklaas-kastanje-hekwerk-poorten",
    title: "Project Sint-Niklaas – Kastanje hekwerk 1 m met poorten",
    summary: "Kastanje hekwerk van 1 m hoog met een latafstand van 4/5 cm en kastanje poorten rond de nieuwe speeltuin van een schoolgebouw in Sint-Niklaas, geplaatst door Natuurhout.",
    description: [
      "Op de speelplaats van een schoolgebouw in Sint-Niklaas plaatsten we kastanje hekwerk rond de nieuwe groenzone. Het hekwerk is 1 m hoog, met een latafstand van 4/5 cm: de latten staan dicht genoeg bij elkaar zodat kinderen er niet door kunnen.",
      "Het hekwerk staat op een betonnen boord, gespannen tussen kastanje palen. Voor de versteviging plaatsten we halfronde kastanje palen horizontaal over de hele lengte, tegen de palen. Zo blijft het hekwerk stevig en staat het mooi recht. In de hoeken houden schoren het hekwerk strak gespannen.",
      "In het hekwerk kwamen kastanje poorten in dezelfde hoogte, met een schuine schoor die de poort recht houdt en zware poortpalen aan beide kanten. Zo blijft de zone toegankelijk voor onderhoud en voor de kinderen, onder begeleiding.",
    ],
    products: [
      { href: "/project/rasterwerk-kastanjehout/", label: "Kastanje hekwerk 1 m (4/5 cm)" },
      { href: "/shop/kastanje-poorten/", label: "Kastanje poorten" },
      { href: "/project/kastanjepalen/", label: "Kastanje palen" },
      { href: "/shop/halfronde-palen/", label: "Halfronde kastanje palen (horizontaal, als versteviging)" },
      { href: "/shop/beslag-hang-sluitwerk/", label: "Hang- en sluitwerk" },
    ],
    photos: [
      sintNiklaas("01-poort-hekwerk", "Kastanje poort in kastanje hekwerk van 1 m op de speelplaats van een school in Sint-Niklaas", 1600, 1128),
      sintNiklaas("02-poort-zijkant", "Kastanje poort en hekwerk op een betonnen boord, gezien van opzij"),
      sintNiklaas("03-poort-dichtbij", "De kastanje poort van dichtbij, met schuine schoor en zware poortpalen", 1200, 1600),
      sintNiklaas("04-overzicht", "Overzicht van het kastanje hekwerk rond de groenzone van de school", 1200, 1600),
      sintNiklaas("05-speelplaats", "Kastanje hekwerk rond de nieuwe groenzone op de speelplaats"),
      sintNiklaas("06-hoek-poort", "Kastanje hekwerk met poort in de hoek van de groenzone"),
      sintNiklaas("07-hoek", "Hoek van het kastanje hekwerk op de betonnen boord"),
      sintNiklaas("08-lange-zijde", "De lange zijde van het kastanje hekwerk, met de schoolgebouwen erachter"),
      sintNiklaas("09-langs-gebouw", "Kastanje hekwerk van 1 m langs het schoolgebouw, verstevigd met horizontale halfronde kastanje palen"),
      sintNiklaas("10-poort-voorkant", "Kastanje poort van voren, met schoor en liggers", 1200, 1600),
      sintNiklaas("11-poort-scharnieren", "Kastanje poort met verzinkte scharnieren in het hekwerk"),
      sintNiklaas("12-detail-draad", "Detail van het kastanje hekwerk: latten met verzinkte draad, 4/5 cm uit elkaar", 1200, 1600),
      sintNiklaas("13-plaatsing", "Tijdens de plaatsing: de kastanje palen staan en de halfronde palen liggen horizontaal als versteviging"),
    ],
  },
  {
    slug: "beveren-cleft-field-poorten",
    title: "Project Beveren – Cleft & Field poorten",
    summary: "Een Cleft & Field poort van 3,60 m voor de oprit en twee smalle Cleft & Field poortjes van 1 m en 90 cm in de tuinpaden, geplaatst door Natuurhout in Beveren.",
    description: [
      "In Beveren plaatsten we drie Cleft & Field poorten. Aan de oprit kwam een brede poort van 3,60 m, zodat er met de wagen door gereden kan worden. De poort hangt aan zware eiken palen van 15 x 15 cm, met verzinkte scharnieren.",
      "In de tuin kwamen twee smalle poortjes van 1 m en 90 cm breed tussen de paden: een onder de pergola en een tussen de haag, aan de kant van de straat. Deze poortjes hangen aan eiken palen van 12,5 x 12,5 cm. Ze sluiten de tuin af zonder het zicht te nemen.",
      "Cleft & Field poorten worden gemaakt uit gekloofd hout, met ruwe liggers en een schoorbalk die de poort recht houdt. Ze passen mooi in een landelijke tuin en vergrijzen met de jaren, zonder behandeling.",
    ],
    products: [
      { href: "/project/cleft-field-veldpoorten/", label: "Cleft & Field veldpoorten" },
      { href: "/project/eiken-palen/", label: "Eiken palen 15 x 15 en 12,5 x 12,5 cm" },
      { href: "/shop/beslag-hang-sluitwerk/", label: "Hang- en sluitwerk" },
    ],
    photos: [
      beveren("01-oprit", "Cleft & Field poort van 3,60 m breed voor de oprit in Beveren", true),
      beveren("02-pergola", "Smal Cleft & Field poortje onder de pergola, tussen de tuinpaden"),
      beveren("04-pergola-dichtbij", "Het poortje onder de pergola van dichtbij, met verzinkte scharnier"),
      beveren("05-pergola-straatkant", "Het poortje onder de pergola gezien vanaf de straatkant"),
      beveren("06-haagpoort", "Cleft & Field poortje tussen de haag, gezien vanuit de tuin"),
      beveren("07-haagpoort-akker", "Het poortje in de haag aan de straatkant, met de akker erachter"),
      beveren("08-haagpoort-beslag", "Detail van het poortje met verzinkte scharnieren en sluiting"),
    ],
  },
  {
    slug: "lokeren-robinia-poorten-hekwerk",
    title: "Project Lokeren – Robinia poorten & hekwerk",
    summary: "Een dubbele en een enkele robinia poort van 1,20 m hoog naast elkaar, met een stuk robinia hekwerk, geplaatst door Natuurhout in Lokeren.",
    description: [
      "In Lokeren plaatsten we robinia poorten en robinia hekwerk van 1,20 m hoog. Naast de woning kwam een enkele poort van 1 m breed, met daarnaast een dubbele poort van twee vleugels van 1,50 m. Zo is er een doorgang van 3 m breed, waar ook een wagen door kan.",
      "Bij een dubbele poort werken we altijd met een vaste poort en een looppoort. De vaste poort zetten we vast met een grondgrendel, de looppoort is de vleugel die u dagelijks opent. Zo blijft de vaste poort altijd goed staan en heeft de looppoort een stevig punt om tegen te sluiten. Dat geeft de hele poort extra stevigheid.",
      "De poorten hangen aan stevige gezaagde robinia palen, met zware verzinkte scharnieren. Naast de dubbele poort loopt een stuk robinia hekwerk van 1,20 m langs de border.",
      "Robinia is een van de duurzaamste houtsoorten van Europa en vergrijst mooi met de jaren, zonder behandeling.",
    ],
    products: [
      { href: "/shop/robinia-poort/", label: "Robinia poorten" },
      { href: "/project/robinia-rasterwerk/", label: "Robinia hekwerk" },
      { href: "/shop/vierkant-gezaagde-robinia-palen/", label: "Gezaagde robinia palen" },
      { href: "/shop/beslag-hang-sluitwerk/", label: "Hang- en sluitwerk" },
    ],
    photos: [
      lokeren("01-vooraanzicht", "Enkele en dubbele robinia poort van 1,20 m hoog naast elkaar in Lokeren", 1600, 1200),
      lokeren("02-overzicht", "De robinia poorten met het robinia hekwerk ernaast, onder de boom", 1400, 1400),
      lokeren("03-dubbele-poort", "Dubbele robinia poort met zware verzinkte scharnieren en een grondgrendel op de vaste poort", 1400, 1400),
      lokeren("04-enkele-poort", "Enkele robinia poort van 1 m breed naast de woning", 1400, 1400),
      lokeren("05-poort-hekwerk", "De dubbele robinia poort schuin gezien, met het robinia hekwerk erachter", 1400, 1400),
      lokeren("06-hekwerk", "Robinia hekwerk van 1,20 m naast de poortpaal, langs de border", 1200, 1600),
      lokeren("07-hekwerk-zijkant", "De robinia poort en het hekwerk van opzij gezien", 1200, 1600),
    ],
  },
  {
    slug: "aalst-kastanje-hekwerk-dubbele-poort",
    title: "Project Aalst – Kastanje hekwerk & dubbele premium poort",
    summary: "Vijf rollen kastanje hekwerk van 1,20 m (latafstand 4/5 cm) en een dubbele kastanje premium poort, geleverd en geplaatst door Natuurhout in Aalst.",
    description: [
      "In Aalst plaatsten we kastanje hekwerk van 1,20 m hoog met een latafstand van 4/5 cm, rond een tuin die grenst aan een open akker. Het gaat om vijf rollen hekwerk, opgehangen aan dertien kastanje palen van 1,80 m (ø 8-10 cm). Het hekwerk loopt langs de haag, volgt de hoek van het perceel en sluit aan tegen de woning.",
      "Naast de woning kwam een dubbele kastanje premium poort: twee premium poorten van 1,20 m breed en 1,00 m hoog, samen een brede doorgang over het grindpad. De poorten hangen aan stevige kastanje poortpalen, met hang- en sluitwerk en een grondgrendel om de ene vleugel vast te zetten.",
      "De laatste twee foto's tonen de tuin nog voor de plaatsing, zonder afsluiting naar de akker. Kastanjehout is van nature duurzaam en vergrijst mooi met de jaren, zonder behandeling.",
    ],
    products: [
      { href: "/project/rasterwerk-kastanjehout/", label: "Kastanje hekwerk" },
      { href: "/project/franse-poorten/", label: "Kastanje premium poorten" },
      { href: "/project/kastanjepalen/", label: "Kastanje palen" },
      { href: "/shop/beslag-hang-sluitwerk/", label: "Hang- en sluitwerk" },
    ],
    photos: [
      aalst("01-resultaat", "Kastanje hekwerk 1,20 m en dubbele kastanje premium poort naast de woning in Aalst", true),
      aalst("02-dubbele-poort", "Dubbele kastanje premium poort van 2 x 1,20 m breed en 1,00 m hoog over het grindpad"),
      aalst("03-zicht-woning", "Kastanje hekwerk en dubbele premium poort langs de woning, met de akker ernaast"),
      aalst("04-hoek", "Kastanje hekwerk met latafstand 4/5 cm dat de hoek van het perceel volgt", true),
      aalst("06-veld", "Kastanje hekwerk tussen de tuin en de open akker"),
      aalst("07-achterkant", "Kastanje hekwerk van aan de woning tot achteraan de tuin"),
      aalst("08-poortpaal", "Kastanje poortpaal tegen de gevel, met de poortvleugel ertegen"),
      aalst("12-levering", "Levering met de Natuurhout-bestelbus in Aalst"),
      aalst("09-voor", "De tuin in Aalst voor de plaatsing: haag zonder afsluiting naar de akker"),
      aalst("10-voor", "Voor de plaatsing: de rand van de tuin langs de akker"),
    ],
  },
  {
    slug: "wachtebeke-dubbele-maatwerkpoort-eiken-palen",
    title: "Project Wachtebeke – Kastanje premium maatwerkpoorten op eiken palen",
    summary: "Kastanje premium maatwerkpoorten van 120 cm hoog, een dubbele en een enkele, op maat gemaakt om de bestaande poorten te vervangen en bevestigd aan eiken palen, in Wachtebeke.",
    description: [
      "In Wachtebeke vervingen we de bestaande poorten door kastanje premium maatwerkpoorten van 120 cm hoog: een dubbele poort aan de wei en een enkele poort bij de schuur. Beide poorten zijn op maat gemaakt, zodat ze precies in de bestaande doorgang passen en aansluiten op het hekwerk ernaast.",
      "Bij een dubbele poort werken we altijd met een vaste poort en een looppoort. De vaste poort zetten we vast met een grondgrendel, de looppoort is de vleugel die u dagelijks opent. Zo blijft de vaste poort altijd goed staan en heeft de looppoort een stevig punt om tegen te sluiten. Dat geeft de hele poort extra stevigheid.",
      "Alle vleugels hangen aan stevige eiken palen, met zware verzinkte scharnieren. Eik is hard en duurzaam en draagt het gewicht van een brede poort zonder problemen.",
      "Kastanje en eik vergrijzen allebei mooi met de jaren, zonder behandeling.",
    ],
    products: [
      { href: "/project/maatwerk-poorten/", label: "Kastanje premium maatwerkpoorten" },
      { href: "/project/eiken-palen/", label: "Eiken palen" },
      { href: "/shop/beslag-hang-sluitwerk/", label: "Hang- en sluitwerk" },
    ],
    photos: [
      wachtebeke("01-vooraanzicht", "Dubbele kastanje premium maatwerkpoort van 120 cm hoog op eiken palen in Wachtebeke", true),
      wachtebeke("02-scharnieren", "De dubbele poort met zware verzinkte scharnieren en een grondgrendel op de vaste poort", true),
      wachtebeke("03-overzicht", "De dubbele maatwerkpoort tussen het bestaande hekwerk, met de akker erachter", true),
      wachtebeke("04-open", "Beide vleugels van de maatwerkpoort open, tussen de eiken palen", true),
      wachtebeke("05-wei", "De gesloten poort gezien van aan de wei, met de Natuurhout-bestelbus", true),
      wachtebeke("06-schuin", "Kastanje maatwerkpoort schuin gezien, aan de eiken paal"),
      wachtebeke("07-eiken-paal", "Eiken paal en kastanje latten van de maatwerkpoort"),
      wachtebeke("08-latten", "Detail van de gekloofde kastanje latten met gepunte kop"),
      wachtebeke("09-vleugel", "Een vleugel van de maatwerkpoort aan zijn eiken paal"),
      wachtebeke("10-enkele-poort", "Enkele kastanje premium maatwerkpoort op eiken palen bij de schuur"),
      wachtebeke("11-enkele-poort-achter", "De enkele maatwerkpoort bij de schuur, van de andere kant"),
    ],
  },
  {
    slug: "ninove-kastanje-hekwerk-premium-poort",
    title: "Project Ninove – Kastanje hekwerk & premium poort",
    summary: "Kastanjehekwerk van 1,20 m hoog rond een wadi, met een bijpassende kastanje premium poort, geleverd en geplaatst door Natuurhout in Ninove.",
    description: [
      "In Ninove plaatsten we 120 meter kastanjehekwerk van 1,20 m hoog rond een wadi: een groene laagte die regenwater opvangt en langzaam in de bodem laat zakken. Het hekwerk volgt de bochten van het terrein en sluit het hele perceel mooi af. De kastanje palen van 180 cm (ø 8-10 cm) werden eerst uitgezet en daarna één voor één in de grond geklopt.",
      "Tussen de palen spanden we spandraad en daaraan hingen we het hekwerk op. De spandraad geeft het geheel extra stevigheid. We hingen het hekwerk zo'n 10 cm boven het maaiveld, zodat er eronder nog gemaaid kan worden.",
      "Aan de toegang plaatsten we een kastanje premium poort van 1,20 m, in dezelfde hoogte als het hekwerk. Zo vormen hekwerk en poort één geheel. Kastanjehout is van nature duurzaam en vergrijst mooi met de jaren, zonder behandeling.",
    ],
    products: [
      { href: "/project/rasterwerk-kastanjehout/", label: "Kastanje hekwerk" },
      { href: "/project/franse-poorten/", label: "Kastanje premium poorten" },
      { href: "/project/kastanjepalen/", label: "Kastanje palen" },
    ],
    photos: [
      ninove("01-resultaat", "Kastanjehekwerk 1,20 m geplaatst in Ninove, zicht op het afgewerkte perceel", 1600, 1200),
      ninove("02-premium-poort", "Kastanje premium poort 1,20 m met Natuurhout-bordje", 900, 1600),
      ninove("03-hekwerk", "Kastanjehekwerk 1,20 m langs een grasveld in Ninove", 1500, 1125),
      ninove("04-hekwerk-bocht", "Kastanjehekwerk dat in een bocht het terrein volgt", 1600, 1200),
      ninove("05-hekwerk-detail", "Detail van kastanjelatten en spandraad", 1200, 1600),
      ninove("06-plaatsing", "Plaatsing van kastanjehekwerk door Natuurhout", 1200, 1600),
      ninove("07-palen-uitzetten", "Kastanje palen uitgezet voor de plaatsing", 1200, 1600),
      ninove("08-levering", "Levering met de Natuurhout-bestelbus en aanhanger", 1600, 1200),
    ],
    video: {
      src: "/video/ninove-kastanje-hekwerk-plaatsing.mp4",
      poster: "/video/ninove-kastanje-hekwerk-plaatsing.jpg",
      title: "Video van de plaatsing van kastanjehekwerk en een premium poort rond een wadi in Ninove",
      width: 720,
      height: 1280,
      uploadDate: "2026-11-25",
      seconds: 47,
    },
  },
  {
    slug: "mariakerke-kastanje-hekwerk-maatwerk-poortjes",
    title: "Project Mariakerke – Kastanje hekwerk & maatwerk poortjes",
    summary: "Laag kastanje hekwerk en kastanje premium maatwerkpoortjes van 60 cm hoog in Mariakerke, zodat de kleine honden niet meer in de borders spelen.",
    description: [
      "In deze tuin in Mariakerke plaatsten we kastanje hekwerk rond de borders, met kastanje premium maatwerkpoortjes van 60 cm hoog. Zo lopen de kleine honden van de klant nog vrij over het gazon, maar spelen ze niet meer in de bloemen en planten.",
      "Het hekwerk volgt de bochten van de borders en het graspad ertussen. De poortjes zijn op maat gemaakt, met pen-en-gatverbindingen en een schoor, en hangen met verzinkte scharnieren aan stevige kastanje poortpalen. Zo blijven de borders makkelijk bereikbaar om te onderhouden.",
    ],
    products: [
      { href: "/project/rasterwerk-kastanjehout/", label: "Kastanje hekwerk" },
      { href: "/project/maatwerk-poorten/", label: "Kastanje premium maatwerkpoorten" },
      { href: "/project/kastanjepalen/", label: "Kastanje palen" },
    ],
    photos: [
      mariakerke(1, "Kastanje premium maatwerkpoortje van 60 cm hoog tussen twee kastanje poortpalen in Mariakerke", true),
      { ...mariakerke(6, "Het poortje in het kastanje hekwerk, met het tuinpad en de vijver erachter"), height: 994 },
      mariakerke(2, "Tuin in Mariakerke met laag kastanje hekwerk rond de borders langs het gazon"),
      mariakerke(7, "Kastanje maatwerkpoortje van dichtbij, tussen de border en het gazon"),
      mariakerke(3, "Het poortje met pen-en-gatverbindingen en een schoor, aan verzinkte scharnieren"),
      mariakerke(4, "Graspad tussen twee borders, afgezet met kastanje hekwerk dat de bochten volgt"),
      mariakerke(5, "Kastanje hekwerk van dichtbij langs het gazon, met de borders erachter"),
      { ...mariakerke(8, "Kastanje hekwerk tussen de rozen in de border, zodat de honden er niet meer in spelen"), width: 1125, height: 1500 },
    ],
  },
  {
    slug: "menen-kastanje-poort-hekwerk",
    title: "Project Menen – Kastanje poort & hekwerk",
    summary: "Kastanje hekwerk van 100 cm en een kastanje premium poortje in Menen, aan de gevel bevestigd met halfronde palen en met een robinia poortpaal.",
    description: [
      "Plaatsing van kastanje hekwerk van 100 cm hoog met een latafstand van 4/5 cm en een kastanje premium poortje in Menen. Tegen de gevel bevestigden we halfronde kastanje palen, met stalen pluggen in de muur. Aan de ene kant zit daar het hekwerk aan vast, aan de andere kant hangt het poortje ertegen. Zo zit alles extra stevig.",
      "Als poortpaal in de grond gebruikten we een geschaafde robinia paal, voor extra stevigheid. Robinia is steviger en duurzamer dan kastanje en daardoor ideaal als poortpaal. Kastanje en robinia laten zich makkelijk combineren: ze vergrijzen op dezelfde manier.",
    ],
    products: [
      { href: "/project/rasterwerk-kastanjehout/", label: "Kastanje hekwerk" },
      { href: "/project/franse-poorten/", label: "Kastanje premium poorten" },
      { href: "/shop/halfronde-palen/", label: "Halfronde palen" },
      { href: "/shop/vierkant-gezaagde-robinia-palen/", label: "Gezaagde robinia palen" },
    ],
    photos: [
      menen(1, "Kastanje premium poortje tussen de gevel en het kastanje hekwerk in Menen"),
      menen(2, "Het poortje met scharnieren aan een halfronde kastanje paal tegen de gevel", true),
      menen(3, "Kastanje poortje en hekwerk naast de woning", true),
      menen(4, "Kastanje hekwerk vastgemaakt aan de gevel"),
      menen(5, "Halfronde kastanje palen met stalen pluggen tegen de muur", true),
      menen(6, "Kastanje hekwerk langs de haag in de tuin"),
      menen(7, "Kastanje hekwerk langs de hoge haag, met de robinia poortpaal vooraan"),
    ],
  },
  {
    slug: "denderleeuw-kastanje-hekwerk-vlechtschermen",
    title: "Project Denderleeuw – Kastanje hekwerk & hazelaar vlechtschermen",
    summary: "Nieuw kastanje hekwerk langs de nieuwe oprit en hazelaar vlechtschermen met halve latten van 1m80 achteraan de tuin in Denderleeuw.",
    description: [
      "In 2015 plaatsten we bij deze klant in Denderleeuw kastanje hekwerk. Bij de aanleg van een nieuwe oprit moest het bestaande hekwerk worden vervangen, en daarvoor rekenden ze opnieuw op Natuurhout.",
      "Achteraan de tuin plaatsten we hazelaar vlechtschermen met halve latten van 1m80 hoog. We hingen ze iets hoger, zodat er zeker geen inkijk is en ze ook wat bescherming bieden tegen ongewenste bezoekers.",
    ],
    products: [
      { href: "/project/rasterwerk-kastanjehout/", label: "Kastanje hekwerk" },
      { href: "/project/hazelaar-vlechtscherm-hasseltre/", label: "Hazelaar vlechtschermen – halve latten" },
    ],
    photos: [
      denderleeuw(2, "Hazelaar vlechtschermen met halve latten van 1m80 achteraan de tuin, onder een treurwilg"),
      denderleeuw(1, "Nieuw kastanje hekwerk langs de nieuwe oprit in Denderleeuw"),
      denderleeuw(3, "Rij hazelaar vlechtschermen langs het gazon, met de weide erachter"),
      denderleeuw(4, "Close-up van de gevlochten halve hazelaar latten tussen de palen", true),
      denderleeuw(5, "Het oude kastanje hekwerk uit 2015, vlak voor de vervanging"),
    ],
  },
  {
    slug: "overmere-maatwerk-poorten-hekwerk",
    title: "Project Overmere – Maatwerk poorten & kastanje hekwerk",
    summary: "Dubbele kastanje premium maatwerk poort op eiken palen en kastanje hekwerk van 120 cm hoog langs de sloot in Overmere.",
    description: [
      "Plaatsing van een dubbele kastanje premium maatwerk poort in Overmere: twee vleugels van 120 cm hoog en 190 cm breed. De poorten hangen aan eiken palen, ook uit ons eigen assortiment.",
      "De oprit moet nog worden aangelegd. Daarom hangt de poort voorlopig wat hoger: zo past ze straks perfect boven de afgewerkte oprit.",
      "Langs de sloot kwam kastanje hekwerk van 120 cm hoog met een latafstand van 7/8 cm, tot tegen de woning. Zo houdt het hekwerk de kleine kinderen tegen en kunnen ze niet in de sloot vallen.",
    ],
    products: [
      { href: "/project/maatwerk-poorten/", label: "Kastanje premium maatwerk poorten" },
      { href: "/project/rasterwerk-kastanjehout/", label: "Kastanje hekwerk" },
      { href: "/project/eiken-palen/", label: "Eiken palen" },
    ],
    photos: [
      overmere(1, "Dubbele kastanje premium maatwerk poort op eiken palen in Overmere, met het hekwerk erachter", 1500, 1125),
      overmere(2, "Bovenkant van de maatwerk poort, met het kastanje hekwerk langs de sloot", 1600, 1200),
      overmere(3, "Kastanje hekwerk van 120 cm hoog langs de sloot", 1125, 1500),
      overmere(4, "Kastanje hekwerk langs de sloot, met zicht op de weide", 1125, 1500),
      overmere(5, "Kastanje hekwerk tot tegen de woning", 1125, 1500),
    ],
  },
  {
    slug: "zele-hazelaar-hekwerk",
    title: "Project Zele – Hazelaar hekwerk & poortje",
    summary: "Hazelaar hekwerk van 120 cm hoog rond een tuin in Zele, met een kastanje premium poortje.",
    description: [
      "Plaatsing van hazelaar hekwerk van 120 cm hoog met een latafstand van 3/5 cm rond een tuin in Zele. Het hekwerk loopt rond het gazon, langs de border en onder de treurwilg door.",
      "Aan het terras kwam een kastanje premium poortje van 100 x 100 cm, zodat de tuin vlot bereikbaar blijft.",
    ],
    products: [
      { href: "/project/hazelaarrasterwerk/", label: "Hazelaar hekwerk" },
      { href: "/project/franse-poorten/", label: "Kastanje premium poorten" },
    ],
    photos: [
      zele(1, "Hazelaar hekwerk van 120 cm onder een treurwilg, met het gazon erachter", true),
      zele(2, "Kastanje premium poortje van 100 x 100 cm aan het terras, naast het hazelaar hekwerk"),
      zele(3, "Hazelaar hekwerk achter een boom en een bloembak op het terras"),
      zele(4, "Het poortje open, met zicht op het hazelaar hekwerk rond de tuin"),
      zele(5, "Lange rij hazelaar hekwerk rond het gazon"),
      zele(6, "Hazelaar hekwerk in de hoek van de tuin, langs de border"),
      zele(7, "Close-up van de hazelaar latten met verzinkte draad"),
      zele(8, "Recht stuk hazelaar hekwerk langs het gazon"),
    ],
  },
  {
    slug: "lievegem-robinia-hekwerk",
    title: "Project Lievegem – Robinia hekwerk",
    summary: "Robinia hekwerk langs de straat en rond de tuin in Lievegem.",
    description: [
      "Plaatsing van robinia hekwerk langs de straat en rond de tuin van een woning in Lievegem. Het hekwerk volgt de bocht van de weg en sluit in de tuin aan op de bestaande draadafsluiting.",
      "Robinia is een van de duurzaamste Europese houtsoorten: onbehandeld gaat het jarenlang mee in de grond en het kleurt na verloop van tijd mooi zilvergrijs.",
    ],
    products: [{ href: "/project/robinia-rasterwerk/", label: "Robinia hekwerk" }],
    photos: [
      lievegem(1, "Robinia hekwerk langs de straat in Lievegem, onder hoge bomen"),
      lievegem(2, "Robinia hekwerk met het Natuurhout-bordje, langs de weg in Lievegem", true),
      lievegem(3, "Lange rij robinia hekwerk langs de rijweg"),
      lievegem(4, "Robinia hekwerk in de tuin, aangesloten op de bestaande draadafsluiting"),
      lievegem(5, "Robinia hekwerk gezien vanuit de tuin, met zicht op de weide aan de overkant"),
      lievegem(6, "Close-up van de gekloven robinia latten met verzinkte draad"),
      lievegem(7, "Robinia hekwerk langs de gevel en de struiken in de tuin"),
    ],
  },
];

export const newProjectHref = (project: NewProject) => `/realisaties/${project.slug}/`;
export const getNewProject = (slug: string) => NEW_PROJECTS.find((project) => project.slug === slug);

// Most telling project first within each kind.
const PROJECTS: Record<Kind, string[]> = {
  hekwerk: [
    "/realisaties/drongen-kastanje-hekwerk-180-premium-poort/",
    "/project/project-zele/",
    "/realisaties/sint-niklaas-kastanje-hekwerk-poorten/",
    "/realisaties/aalst-kastanje-hekwerk-dubbele-poort/",
    "/realisaties/ninove-kastanje-hekwerk-premium-poort/",
    "/realisaties/mariakerke-kastanje-hekwerk-maatwerk-poortjes/",
    "/realisaties/menen-kastanje-poort-hekwerk/",
    "/realisaties/overmere-maatwerk-poorten-hekwerk/",
    "/realisaties/denderleeuw-kastanje-hekwerk-vlechtschermen/",
    "/project/rasterwerk120cm-moerkerke/",
    "/project/project-ronse-hondenweide/",
    "/project/project-grembergen-rasterwerk-90cm/",
    "/project/project-zele-rasterwerk-1-00m-75-8cm/",
    "/project/project-lochristi-rasterwerk-poort-1-20m/",
    "/project/project-huivelde-rasterwerk-cleftfield-poort/",
    "/project/project-zulte/",
    "/project/international-airport/",
    "/project/project-dendermonde-padouk-poort/",
  ],
  vlechtschermen: [
    "/realisaties/denderleeuw-kastanje-hekwerk-vlechtschermen/",
    "/project/project-merelbeke-hazelaarschermen/",
    "/project/project-berlare-vlechtschermen-maatwerk-poort/",
    "/project/project-brugge/",
    "/project/project-hamme3/",
    "/project/project-destelbergen/",
  ],
  "maatwerk-poort": [
    "/realisaties/wachtebeke-dubbele-maatwerkpoort-eiken-palen/",
    "/realisaties/mariakerke-kastanje-hekwerk-maatwerk-poortjes/",
    "/realisaties/overmere-maatwerk-poorten-hekwerk/",
    "/project/project-sint-niklaas-maatwerk-poort-rasterwerk-1-80m/",
    "/project/project-lebbeke/",
    "/project/project-berlare-vlechtschermen-maatwerk-poort/",
    "/project/project-hamme3/",
  ],
  "premium-poort": [
    "/realisaties/drongen-kastanje-hekwerk-180-premium-poort/",
    "/realisaties/sint-gillis-waas-post-rail-kippengaas-premium-poorten/",
    "/realisaties/aalst-kastanje-hekwerk-dubbele-poort/",
    "/realisaties/menen-kastanje-poort-hekwerk/",
    "/realisaties/ninove-kastanje-hekwerk-premium-poort/",
    "/realisaties/mariakerke-kastanje-hekwerk-maatwerk-poortjes/",
    "/realisaties/zele-hazelaar-hekwerk/",
    "/project/project-lochristi-rasterwerk-poort-1-20m/",
    "/project/rasterwerk120cm-moerkerke/",
  ],
  "cleft-field": [
    "/realisaties/beveren-cleft-field-poorten/",
    "/project/project-waasmunster-cleft-field-poorten-1-50m-2x-2-40m/",
    "/project/project-keerbergen-cleftfield-poort-3-60m/",
    "/project/project-lebbeke-cleft-field-poort/",
    "/project/project-huivelde-rasterwerk-cleftfield-poort/",
    "/project/project-destelbergen/",
  ],
  "post-rail": ["/realisaties/sint-gillis-waas-post-rail-kippengaas-premium-poorten/", "/project/project-sintgilleswaas-postrail/", "/project/project-hamme5/"],
  robinia: ["/realisaties/lokeren-robinia-poorten-hekwerk/", "/realisaties/lievegem-robinia-hekwerk/", "/realisaties/menen-kastanje-poort-hekwerk/"],
  hazelaar: ["/realisaties/zele-hazelaar-hekwerk/"],
  lariks: ["/realisaties/sint-gillis-waas-lariks-poort-wand/", "/project/project-overmere/", "/project/project-overmere-2/"],
  eiken: ["/realisaties/sint-gillis-waas-lariks-poort-wand/", "/realisaties/beveren-cleft-field-poorten/", "/realisaties/sint-gillis-waas-post-rail-kippengaas-premium-poorten/", "/realisaties/wachtebeke-dubbele-maatwerkpoort-eiken-palen/", "/realisaties/overmere-maatwerk-poorten-hekwerk/"],
  halfrond: ["/realisaties/sint-niklaas-kastanje-hekwerk-poorten/", "/realisaties/menen-kastanje-poort-hekwerk/"],
};

// Product pages (WordPress /project/ pages and webshop /shop/ handles).
const BY_PAGE: Record<string, Kind> = {
  "/project/rasterwerk-kastanjehout/": "hekwerk",
  "/project/kastanjepalen/": "hekwerk",
  "/project/hazelaarvlechtschermen/": "vlechtschermen",
  "/project/hazelaar-vlechtscherm-hasseltre/": "vlechtschermen",
  "/project/maatwerk-poorten/": "maatwerk-poort",
  "/project/franse-poorten/": "premium-poort",
  "/project/cleft-field-veldpoorten/": "cleft-field",
  "/project/post-rail-2/": "post-rail",
  "/project/lariks-schaal-delen-2/": "lariks",
  "/project/robinia-rasterwerk/": "robinia",
  "/project/robinia-palen/": "robinia",
  "/project/hazelaarrasterwerk/": "hazelaar",
  "/project/eiken-palen/": "eiken",
};

const BY_HANDLE: Record<string, Kind> = {
  "kastanje-rasterwerk": "hekwerk",
  "kastanje-hekwerk-1-50m": "hekwerk",
  "kastanje-hekwerk-100cm-4-5cm": "hekwerk",
  "kastanje-hekwerk-100cm-7-9cm": "hekwerk",
  palen: "hekwerk",
  "hazelaar-vlechtscherm-hasseltre": "vlechtschermen",
  "hazelaar-scherm-trepanel": "vlechtschermen",
  "hazelaar-vlechtscherm-80cm-hoog-x-150cm-breed": "vlechtschermen",
  "kastanje-poorten": "premium-poort",
  "cleft-field-poorten": "cleft-field",
  "post-rail-omheining": "post-rail",
  "lariks-planken-delen": "lariks",
  "robinia-hekwerk": "robinia",
  "robinia-palen": "robinia",
  "vierkant-gezaagde-robinia-palen": "robinia",
  "robinia-poort": "robinia",
  "eiken-palen": "eiken",
  "halfronde-palen": "halfrond",
  "hazelaar-hekwerk": "hazelaar",
};

// Card titles where the WordPress title is generic or used twice.
const TITLES: Record<string, string> = {
  "/project/project-brugge/": "Project Brugge – Vlechtschermen",
  "/project/project-huivelde-rasterwerk-cleftfield-poort/": "Project Huivelde – Rasterwerk & Cleft & Field Poort",
  "/project/project-overmere-2/": "Project Overmere – Lariks schutting",
};

export type Realisatie = { href: string; title: string; image: string; alt: string; /** One line (projects added after WordPress). */ summary?: string };

function realisatie(pathname: string): Realisatie | null {
  const added = NEW_PROJECTS.find((project) => newProjectHref(project) === pathname);
  if (added) return { href: pathname, title: added.title, image: added.photos[0].src, alt: added.photos[0].alt, summary: added.summary };
  const page = legacyPages.find((candidate) => candidate.pathname === pathname);
  const image = page?.blocks.find((block) => block.type === "image");
  if (!page || !image || image.type !== "image") return null;
  const title = TITLES[pathname] ?? page.title.split(" | ")[0].trim();
  return { href: page.pathname, title, image: image.src, alt: image.alt || title };
}

/** Customer projects for a product page or webshop product, best first. */
export function realisatiesFor({ pathname, handle }: { pathname?: string; handle?: string }, limit = 4): Realisatie[] {
  const kind = (pathname && BY_PAGE[pathname]) || (handle && BY_HANDLE[handle]);
  if (!kind) return [];
  return PROJECTS[kind].map(realisatie).filter((item): item is Realisatie => item !== null).slice(0, limit);
}

/** The projects added after the WordPress site, newest first, as cards. */
export function newRealisaties(): Realisatie[] {
  return NEW_PROJECTS.map((project) => realisatie(newProjectHref(project))).filter((item): item is Realisatie => item !== null);
}

/** Filters on /onze-realisaties/, in this order (only those with projects show). */
export const REALISATIE_FILTERS: { kind: Kind; label: string }[] = [
  { kind: "hekwerk", label: "Kastanje hekwerk" },
  { kind: "premium-poort", label: "Kastanje premium poorten" },
  { kind: "maatwerk-poort", label: "Maatwerk poorten" },
  { kind: "cleft-field", label: "Cleft & Field poorten" },
  { kind: "robinia", label: "Robinia" },
  { kind: "hazelaar", label: "Hazelaar hekwerk" },
  { kind: "vlechtschermen", label: "Vlechtschermen" },
  { kind: "post-rail", label: "Post & Rail" },
  { kind: "lariks", label: "Lariks schaaldelen" },
  { kind: "eiken", label: "Eiken palen" },
  { kind: "halfrond", label: "Halfronde palen" },
];

/** The kinds of product a project shows (PROJECTS). */
export function realisatieKinds(href: string): Kind[] {
  return (Object.keys(PROJECTS) as Kind[]).filter((kind) => PROJECTS[kind].includes(href));
}

/** The WordPress overview's own project cards (/onze-realisaties/), in its order. */
export function snapshotRealisaties(page: LegacyPage): Realisatie[] {
  const $ = load(page.html, null, false);
  return $(".gdlr-classic-portfolio")
    .toArray()
    .flatMap((card) => {
      const link = $(card).find("h3 a").first();
      const image = $(card).find("img").first().attr("src");
      const href = link.attr("href");
      const title = link.text().trim();
      return href && image && title ? [{ href, title, image, alt: title }] : [];
    });
}

/* Project pages -------------------------------------------------------- */

// The product page each kind of project links to.
const KIND_PRODUCT: Record<Kind, { href: string; label: string }> = {
  hekwerk: { href: "/project/rasterwerk-kastanjehout/", label: "Kastanje hekwerk" },
  robinia: { href: "/project/robinia-rasterwerk/", label: "Robinia hekwerk" },
  hazelaar: { href: "/project/hazelaarrasterwerk/", label: "Hazelaar hekwerk" },
  vlechtschermen: { href: "/project/hazelaarvlechtschermen/", label: "Vlechtschermen" },
  "maatwerk-poort": { href: "/project/maatwerk-poorten/", label: "Kastanje premium maatwerk poorten" },
  "premium-poort": { href: "/project/franse-poorten/", label: "Kastanje premium poorten" },
  "cleft-field": { href: "/project/cleft-field-veldpoorten/", label: "Cleft & Field veldpoorten" },
  "post-rail": { href: "/project/post-rail-2/", label: "Post & Rail" },
  lariks: { href: "/project/lariks-schaal-delen-2/", label: "Lariks schaaldelen" },
  eiken: { href: "/project/eiken-palen/", label: "Eiken palen" },
  halfrond: { href: "/shop/halfronde-palen/", label: "Halfronde palen" },
};

export type ProjectProduct = { href: string; label: string; image?: string };

const tilePhoto = new Map(categories.map((tile) => [tile.href, tile.src]));

// A webshop product's card photo, for product links without a menu tile.
function shopPhoto(href: string): string | undefined {
  const product = getProduct(href.match(/^\/shop\/([^/]+)\/$/)?.[1] ?? "");
  return product ? CARD_PHOTOS[product.handle] ?? product.images[0]?.src : undefined;
}

/** The products a project shows, as links to their product pages. */
export function projectProducts(pathname: string): ProjectProduct[] {
  return (Object.keys(PROJECTS) as Kind[])
    .filter((kind) => PROJECTS[kind].includes(pathname))
    .map((kind) => ({ ...KIND_PRODUCT[kind], image: tilePhoto.get(KIND_PRODUCT[kind].href) }));
}

/** Is this WordPress page one of the customer projects? */
export function isLegacyProject(pathname: string): boolean {
  return Object.values(PROJECTS).some((paths) => paths.includes(pathname)) && pathname.startsWith("/project/");
}

export type ProjectView = {
  title: string;
  /** The description, as the snapshot's own HTML blocks. */
  description: { type: "paragraph" | "ul" | "ol" | "blockquote" | "table"; html: string }[];
  /** Headings in the description besides the title (WordPress: "Omschrijving"). */
  label: string;
  photos: { src: string; alt: string }[];
  nav: { href: string; rel: "prev" | "next"; title: string }[];
};

/** A WordPress project page's content, for the shared project layout. */
export function legacyProjectView(page: LegacyPage): ProjectView {
  const headings = page.blocks.filter((block) => block.type === "heading");
  const title = headings[0]?.type === "heading" ? headings[0].text : page.heading;
  const label = headings[1]?.type === "heading" ? headings[1].text : "Omschrijving";
  const description = page.blocks.flatMap((block) =>
    block.type === "heading" || block.type === "image" ? [] : [{ type: block.type, html: block.html }],
  );
  const seen = new Set<string>();
  const photos = page.blocks
    .filter((block) => block.type === "image")
    .flatMap((block) => {
      if (block.type !== "image" || seen.has(block.src)) return [];
      seen.add(block.src);
      return [{ src: block.src, alt: block.alt || `${title}, foto ${seen.size}` }];
    });
  const $ = load(page.html, null, false);
  const nav = $("a[href^='/project/']")
    .toArray()
    .map((a) => {
      const href = $(a).attr("href") ?? "";
      return {
        href,
        rel: $(a).attr("rel") === "next" ? ("next" as const) : ("prev" as const),
        title: TITLES[href] ?? getLegacyPageByPath(href)?.heading ?? href,
      };
    })
    .filter((link, index, all) => all.findIndex((other) => other.href === link.href) === index);
  return { title, description, label, photos, nav };
}

/** The products a new project shows, with their tile photo. */
export function newProjectProducts(project: NewProject): ProjectProduct[] {
  return project.products.map((product) => ({ ...product, image: tilePhoto.get(product.href) ?? shopPhoto(product.href) }));
}
