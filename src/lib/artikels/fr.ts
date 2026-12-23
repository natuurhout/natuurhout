import type { Artikel } from "@/lib/artikels";

/*
 * The tips in French (/fr/conseils/): the how-to of kastanje-hekwerk-plaatsen.ts,
 * "Kastanjes bewaren" and the explanatory WordPress posts. Not here: news
 * (sponsoring), photo posts and Dutch videos. Links carry the Dutch address;
 * the page maps them (localHref). A new tip also goes in FR_ROUTES.
 * Life spans and the durability class follow the product pages, because the
 * old Dutch posts contradict each other. No "@/" values here: npm test reads this file.
 */
export type FrenchTip = Artikel & {
  /** The Dutch page. */
  nl: string;
  /** Photos below the text, with their caption. */
  photos?: { src: string; alt: string }[];
};

const UP = "/wp-content/uploads";

/** Labels in the drawings of the how-to: Dutch → French. */
export const SKETCH_LABELS: Record<string, string> = {
  "Schets: hoekpalen eerst, spantouw ertussen, daarna tussenpalen": "Croquis\u00a0: d’abord les piquets d’angle, puis le cordeau, ensuite les piquets intermédiaires",
  "± ⅓ in de grond": "± ⅓ dans le sol",
  "① hoekpaal": "① piquet d’angle",
  "① eindpaal": "① piquet de fin",
  "② spantouw": "② cordeau",
  "③ tussenpalen": "③ intermédiaires",
  "langs het touw": "le long du cordeau",
  steunpaal: "jambe de force",
  "(optioneel)": "(facultatif)",
  waterpas: "niveau",
  "Schets: rasterwerk tussen twee palen, vastgeschroefd bij de draden, net boven de grond": "Croquis\u00a0: ganivelle entre deux piquets, vissée près des fils, juste au-dessus du sol",
  "① begin aan een eindpaal": "① commencez à un piquet de fin",
  "● = schroef bij elke draadverbinding": "● = une vis à chaque fil",
  spannen: "tendre",
  "net boven de grond": "juste au-dessus du sol",
  "Schets: overschot draad van rol 1 rond het eerste latje van rol 2 draaien": "Croquis\u00a0: enrouler le fil restant du rouleau 1 autour de la première latte du rouleau 2",
  "rol 1": "rouleau 1",
  "rol 2": "rouleau 2",
  "extra draad rond het eerste latje van rol 2 draaien": "enrouler le fil autour de la 1re latte du rouleau 2",
  "Schets: eerst hangpaal, dan poort aan de duimen hangen, daarna sluitpaal": "Croquis\u00a0: d’abord le poteau de suspension, puis le portillon sur les gonds, ensuite le poteau de fermeture",
  hangpaal: "poteau de suspension",
  "poort aan de duimen hangen": "suspendre le portillon aux gonds",
  "sluitpaal + sluiting": "poteau de fermeture + fermeture",
  "snelbeton (optioneel)": "béton rapide (facultatif)",
  "Schets: kastanjehekwerk golft mee met oneffen terrein, paaltop gelijk met de bovenste draad, palen een derde in de grond": "Croquis\u00a0: la ganivelle suit le terrain, le haut des piquets est à hauteur du fil supérieur, un tiers des piquets est dans le sol",
  "paaltop = bovenste draad": "haut du piquet = fil supérieur",
  "hekwerk golft mee met het terrein": "la ganivelle suit le terrain",
};

/** Puts the drawings of the Dutch how-to in place of [[1]], [[2]]…, with French labels. */
export function withSketches(html: string, dutch: string): string {
  const sketches = dutch.match(/<svg[\s\S]*?<\/svg>/g) ?? [];
  const fr = (label: string) => SKETCH_LABELS[label] ?? label;
  return html.replace(/\[\[(\d)\]\]/g, (_, n) =>
    (sketches[Number(n) - 1] ?? "")
      .replace(/aria-label="([^"]*)"/, (_, label) => `aria-label="${fr(label)}"`)
      .replace(/>([^<>]+)<\/text>/g, (_, label) => `>${fr(label)}</text>`),
  );
}

const PLAATSEN = `
<ul class="nh-steps">
  <li><a href="#nh-materiaal"><span>Étape 1</span>Matériel</a></li>
  <li><a href="#nh-palen"><span>Étape 2</span>Placer les piquets</a></li>
  <li><a href="#nh-raster"><span>Étape 3</span>Fixer la ganivelle</a></li>
  <li><a href="#nh-poort"><span>Étape 4</span>Poser le portillon</a></li>
  <li><a href="#nh-afwerking"><span>Étape 5</span>Finition</a></li>
</ul>

<section class="nh-card" id="nh-materiaal">
  <h2><span class="nh-num">1</span>Matériel nécessaire</h2>
  <div class="nh-cols">
    <div class="nh-box">
      <h3>Chez Natuurhout</h3>
      <ul>
        <li><a href="/project/rasterwerk-kastanjehout/">Ganivelles en châtaignier</a> (en rouleau)</li>
        <li><a href="/project/kastanjepalen/">Piquets en châtaignier</a> (écorcés et appointés d’un côté)</li>
        <li><a href="/assortiment/poorten/">Portillon en châtaignier</a></li>
        <li><a href="/shop/houtschroeven/">Vis à bois</a></li>
        <li><a href="/shop/beslag-hang-sluitwerk/">Ferrures et fermeture</a> (comprises avec la plupart des portillons)</li>
        <li><a href="/shop/snelbeton/">Béton rapide</a> pour les poteaux du portillon <em>(facultatif)</em></li>
      </ul>
    </div>
    <div class="nh-box">
      <h3>À prévoir vous-même</h3>
      <ul>
        <li>Perceuse-visseuse + embouts</li>
        <li>Bêche ou <a href="/shop/grondboor/">tarière</a> <span class="nh-badge">à louer ou à acheter</span></li>
        <li><a href="/shop/tuin-voorhamer/">Masse</a> <span class="nh-badge">à louer ou à acheter</span></li>
        <li>Cordeau + petits piquets</li>
        <li>Niveau à bulle</li>
        <li>Mètre ruban</li>
        <li>Scie ou tronçonneuse <em>(facultatif)</em></li>
      </ul>
      <p class="nh-note"><strong>Louer chez Natuurhout&nbsp;:</strong> une masse ou une tarière à main se loue à 10&nbsp;€, avec une caution de 50&nbsp;€ que vous récupérez au retour.</p>
    </div>
  </div>
  <div class="nh-tip"><p><strong>De quelle quantité avez-vous besoin&nbsp;?</strong> Avec notre <a href="/calculator/?keuze=hekwerk">calculateur</a>, vous calculez en quelques clics le nombre de rouleaux, de piquets et de vis, avec un prix indicatif.</p></div>
</section>

<section class="nh-card" id="nh-palen">
  <h2><span class="nh-num">2</span>Placer les piquets en châtaignier</h2>
  <figure class="nh-sketch">
    [[1]]
    <figcaption>D’abord les angles et les extrémités, puis le cordeau, et seulement ensuite les piquets intermédiaires.</figcaption>
  </figure>
  <ol>
    <li>Commencez par les <strong>angles et les extrémités</strong>.</li>
    <li>Tendez un <strong>cordeau</strong> pour déterminer la ligne de la clôture.</li>
    <li>Placez les piquets <strong>bien d’aplomb</strong> à l’aide d’un niveau.</li>
    <li>Enfoncez les piquets d’environ <strong>⅓ de leur longueur dans le sol</strong>.</li>
    <li>Comblez avec de la terre et <strong>tassez bien</strong>.</li>
    <li>Placez ensuite les <strong>piquets intermédiaires</strong> le long du cordeau, en moyenne <strong>tous les 1,80 mètre</strong>.</li>
  </ol>
  <div class="nh-tip"><p><strong>Quelle longueur de piquets&nbsp;?</strong> Environ un tiers va dans le sol. Nous conseillons&nbsp;: ganivelle de <strong>60 cm</strong> → piquets de <strong>1 m</strong>, <strong>80 cm</strong> → <strong>1,20 m</strong>, <strong>90 ou 100 cm</strong> → <strong>1,50 m</strong>, <strong>1,20 m</strong> → <strong>1,80 m</strong>, <strong>1,50 m</strong> → <strong>2 ou 2,50 m</strong> et <strong>1,80 m</strong> → <strong>2,50 m</strong>.</p></div>
  <div class="nh-tip"><p><strong>À quelle distance&nbsp;?</strong> Nous conseillons en moyenne <strong>1,80 m</strong> entre les piquets. Pour une clôture haute (1,50 m et plus), de préférence <strong>1,50 m</strong>. En sol mou, rapprochez-les davantage qu’en sol ferme. Ne laissez jamais plus de <strong>2 mètres</strong> entre deux piquets.</p></div>
  <div class="nh-tip"><p><strong>Conseil&nbsp;:</strong> pour plus de solidité, vous pouvez soutenir les piquets d’angle avec une jambe de force oblique.</p></div>
</section>

<section class="nh-card" id="nh-raster">
  <h2><span class="nh-num">3</span>Fixer la ganivelle</h2>
  <figure class="nh-sketch">
    [[2]]
    <figcaption>Vissez près des fils, tendez bien jusqu’au piquet suivant et laissez la ganivelle juste au-dessus du sol.</figcaption>
  </figure>
  <ol>
    <li>Déroulez la ganivelle le long des piquets.</li>
    <li>Commencez à un <strong>piquet de fin</strong> et vissez la première latte contre le piquet avec des vis à bois.</li>
    <li>Si possible, laissez la ganivelle <strong>juste au-dessus du sol</strong>.</li>
    <li><strong>Tendez bien la ganivelle</strong> entre les piquets. Vous pouvez utiliser une bêche comme levier.</li>
    <li>Vissez chaque fois <strong>près des fils</strong> (là où le fil entoure la latte).</li>
  </ol>

  <h3>Relier deux rouleaux</h3>
  <figure class="nh-sketch">
    [[3]]
  </figure>
  <ul>
    <li>Utilisez le <strong>fil de fer restant</strong> au bout du rouleau pour attacher la première latte du nouveau rouleau.</li>
    <li>Pas assez de fil&nbsp;? Retirez une latte et reliez le fil au bon endroit.</li>
    <li>Ou utilisez nos <a href="/shop/hekwerk-draadverbinders/"><strong>raccords de fil</strong></a> pour une liaison nette et solide.</li>
  </ul>
  <div class="nh-tip nh-why"><p><strong>Pourquoi des <a href="/shop/houtschroeven/">vis</a> plutôt que des crampillons&nbsp;?</strong> C’est plus net, vous pouvez encore repositionner la ganivelle et le travail avance plus vite.</p></div>
</section>

<section class="nh-card" id="nh-poort">
  <h2><span class="nh-num">4</span>Poser le portillon en châtaignier</h2>
  <figure class="nh-sketch">
    [[4]]
    <figcaption>Dans l’ordre&nbsp;: poteau de suspension → suspendre le portillon → poteau de fermeture à la mesure exacte.</figcaption>
  </figure>

  <h3>4.1 Placer le poteau de suspension</h3>
  <ul>
    <li>Commencez par le <strong>poteau</strong> auquel le portillon sera suspendu.</li>
    <li>Creusez un <strong>trou</strong> avec une tarière ou une bêche.</li>
    <li>Placez le poteau <strong>bien droit</strong> et ajoutez éventuellement du <a href="/shop/snelbeton/"><strong>béton rapide</strong></a>.</li>
    <li>Une <strong>jambe de force</strong> oblique donne plus de solidité.</li>
  </ul>
  <h3>4.2 Monter le portillon</h3>
  <ul>
    <li>Vissez les <strong>gonds</strong> au poteau avec des vis à bois.</li>
    <li>Suspendez le portillon et vérifiez qu’il s’ouvre et se ferme facilement.</li>
    <li>En standard, un portillon s’ouvre <strong>vers l’intérieur</strong>, à l’opposé de la rue&nbsp;: les charnières et la fermeture sont prévues ainsi.</li>
  </ul>
  <h3>4.3 Placer le poteau de fermeture</h3>
  <ul>
    <li>Le portillon est suspendu&nbsp;: vous avez maintenant la <strong>mesure exacte</strong> pour le poteau de fermeture. Placez-le de la même façon que le premier.</li>
    <li>Montez la <strong>fermeture</strong> sur le poteau et sur le portillon.</li>
  </ul>
</section>

<section class="nh-card" id="nh-afwerking">
  <h2><span class="nh-num">5</span>Conseils de finition</h2>
  <figure class="nh-sketch">
    [[5]]
  </figure>
  <ul>
    <li>Placez les piquets à la hauteur du <strong>fil supérieur</strong> de la ganivelle.</li>
    <li>Utilisez des <a href="/project/postsaver-voor-palen/"><strong>Postsavers</strong></a> pour prolonger la durée de vie de vos piquets, aussi sur les poteaux du portillon.</li>
    <li>Sur un <strong>terrain irrégulier</strong>&nbsp;: laissez la ganivelle suivre le relief au lieu de la forcer à rester droite.</li>
  </ul>
</section>

<div class="nh-cta">
  <p><strong>Des questions sur la pose&nbsp;?</strong></p>
  <p>Écrivez-nous de préférence à <a href="mailto:info@natuurhout.be">info@natuurhout.be</a>, ou envoyez un <a href="https://wa.me/3252558858">WhatsApp</a>.</p>
  <p>Vous préférez ne pas la poser vous-même&nbsp;? <a href="/offerte-aanvragen/">Demandez un devis</a>, nous le faisons pour vous.</p>
</div>
`;

// Newest first, like the Dutch overview.
export const TIPS_FR: FrenchTip[] = [
  {
    nl: "/tipsenideeen/kastanje-hekwerk-en-poort-plaatsen/",
    slug: "poser-ganivelles-et-portillon",
    title: "Poser des ganivelles et un portillon en châtaignier\u00a0: étape par étape",
    summary: "Poser vous-même vos ganivelles et votre portillon\u00a0? Du matériel et des piquets à la finition\u00a0: voici comment faire, avec un croquis à chaque étape.",
    date: "2026-10-13",
    image: { src: "/fotos/kastanje-hekwerk-weide.jpg", alt: "Ganivelles en châtaignier posées le long d’une pelouse" },
    minutes: 6,
    html: PLAATSEN,
  },
  {
    nl: "/wat-is-kastanjehout/",
    slug: "bois-de-chataignier",
    title: "Qu’est-ce que le bois de châtaignier\u00a0?",
    summary: "Le châtaignier est une alternative écologique au bois imprégné et aux bois durs tropicaux. Propriétés, durée de vie et usages en Belgique.",
    date: "2026-02-17",
    image: { src: "/fotos/kastanje-palen.jpg", alt: "Piquets en châtaignier empilés" },
    minutes: 3,
    html: `
<p>Le <strong>bois de châtaignier</strong> est un bois européen durable, issu du châtaignier commun. En Belgique, on l’utilise beaucoup pour les constructions de jardin, les clôtures et l’agriculture, grâce à sa résistance naturelle à l’humidité et aux moisissures.</p>
<p>Il est connu comme une <strong>alternative écologique au bois imprégné et aux bois durs tropicaux</strong>. Natuurhout fait venir son châtaignier d’Italie, d’Angleterre et de France.</p>
<h2>Définition</h2>
<p>Il s’agit du bois du <strong>châtaignier (Castanea sativa)</strong>. C’est un <strong>feuillu naturellement durable</strong>, riche en <strong>tanin</strong>, qui protège le bois contre&nbsp;:</p>
<ul><li>la pourriture</li><li>les insectes</li><li>les moisissures</li><li>l’humidité</li></ul>
<p>Le châtaignier peut donc être utilisé <strong>à l’extérieur sans traitement chimique</strong>.</p>
<h2>Pourquoi le châtaignier est populaire en Belgique</h2>
<p>Il convient bien à la façon dont on aménage chez nous les jardins, les prairies et les constructions champêtres. Usages typiques&nbsp;:</p>
<ul>
<li><a href="/project/kastanjepalen/">piquets de prairie en châtaignier</a></li>
<li><a href="/project/rasterwerk-kastanjehout/">clôtures et ganivelles</a></li>
<li><a href="/project/franse-poorten/">portillons en châtaignier</a></li>
<li>pergolas</li><li>constructions de jardin</li><li>protection des berges et contre l’érosion</li>
</ul>
<h2>Propriétés du châtaignier</h2>
<ul>
<li>Classe de durabilité 2</li><li>Protection naturelle grâce au tanin</li><li>Couleur chaude, brun doré</li><li>Grisaille naturellement à l’extérieur</li>
<li>Relativement léger mais solide</li><li>Facile à fendre et à travailler</li><li>Convient au contact avec le sol</li>
</ul>
<h2>Combien de temps dure le châtaignier en Belgique&nbsp;?</h2>
<ul><li><strong>10 à 15 ans environ pour un piquet dans le sol</strong></li><li><strong>15 à 25 ans hors sol</strong></li></ul>
<p>La durée de vie exacte dépend&nbsp;:</p>
<ul><li>du type de sol</li><li>de l’humidité</li><li>du diamètre du piquet ou de la poutre</li><li>de l’aération</li></ul>
<p>Comme les piquets sont en contact avec le sol, on les équipe parfois d’un <a href="/project/postsaver-voor-palen/">Postsaver</a>. Il évite la pourriture à l’endroit le plus fragile du piquet.</p>
<h2>Une alternative durable</h2>
<p>Le châtaignier remplace souvent le pin imprégné, les bois durs tropicaux, les poteaux en béton ou le grillage métallique. Les raisons&nbsp;:</p>
<ul><li>aucun traitement chimique nécessaire</li><li>une matière première européenne et renouvelable</li><li>un aspect naturel</li><li>une longue durée de vie</li><li>facile à poser soi-même</li></ul>
<h2>Questions fréquentes</h2>
<h3>Le châtaignier convient-il au climat belge&nbsp;?</h3>
<p>Oui. Il résiste bien à la pluie et à l’humidité, ce qui le rend idéal à l’extérieur.</p>
<h3>Faut-il traiter le châtaignier&nbsp;?</h3>
<p>Non. Il est naturellement durable. Un traitement ne sert qu’à conserver la couleur.</p>
<h3>Qu’est-ce que le tanin&nbsp;?</h3>
<p>Le tanin protège le bois contre la pourriture et les moisissures. C’est lui qui rend le châtaignier naturellement durable.</p>
<h3>Le châtaignier devient-il gris&nbsp;?</h3>
<p>Oui, comme le chêne, le noisetier, le robinier et beaucoup d’autres bois. Cela n’a pas d’effet sur la durée de vie.</p>`,
  },
  {
    nl: "/kastanjehout-bewerken-en-behandelen-wat-je-moet-weten/",
    slug: "travailler-et-traiter-le-chataignier",
    title: "Travailler et traiter le châtaignier\u00a0: ce qu’il faut savoir",
    summary: "Scier, visser, huiler, teinter\u00a0: les réponses aux questions fréquentes sur le travail, le traitement et la finition du châtaignier.",
    date: "2025-06-23",
    image: { src: `${UP}/2025/06/CloseUpKastanje00002-750x330.webp`, alt: "Gros plan de bois de châtaignier" },
    minutes: 3,
    html: `
<p>Le châtaignier est idéal pour les clôtures et les portillons, mais on l’utilise aussi pour des meubles et d’autres projets en bois. Voici les réponses aux questions fréquentes.</p>
<h2>Comment travailler le châtaignier&nbsp;?</h2>
<p><strong>Le châtaignier se travaille bien</strong>, mais tenez compte de sa dureté et de la présence de tanin. Utilisez des outils bien affûtés et travaillez de préférence à faible vitesse pour éviter les éclats. Le bois se laisse bien scier, raboter et poncer.</p>
<p>Pour les <strong>constructions extérieures</strong> comme les clôtures, une finition brute suffit souvent. Pour des <strong>meubles</strong>, nous conseillons un ponçage fin pour obtenir une belle surface égale.</p>
<h2>Quelle est la meilleure finition pour des meubles en châtaignier&nbsp;?</h2>
<p>Nous conseillons une huile naturelle ou un vernis mat. Ils conservent la couleur chaude, brun clair, et protègent contre les taches et l’humidité. Pour des meubles en plein soleil, choisissez une finition résistante aux UV.</p>
<ul>
<li><strong>Huile-cire dure</strong> pour un aspect mat et naturel.</li>
<li><strong>Vernis à l’eau</strong> pour une protection supplémentaire.</li>
<li><strong>Huile de tung</strong> ou <strong>huile de lin</strong> pour un éclat plus profond et un effet déperlant.</li>
</ul>
<h2>Faut-il traiter le châtaignier&nbsp;?</h2>
<p>Pour l’<strong>extérieur, comme les clôtures et les portillons</strong>, ce n’est pas nécessaire. <strong>Le châtaignier est naturellement durable</strong> (classe 2) et résiste à l’humidité et aux insectes. Pour ralentir le grisaillement, vous pouvez appliquer une <strong>huile d’extérieur incolore ou une protection anti-UV</strong>.</p>
<p>Pour l’intérieur ou des meubles, une finition à l’huile ou au vernis est bien conseillée, contre les taches et l’usure.</p>
<h2>Le châtaignier convient-il à la sculpture&nbsp;?</h2>
<p><strong>Il convient moins à la sculpture fine</strong>&nbsp;: sa structure est moins homogène et il peut éclater dans les détails. Pour des objets rustiques ou des panneaux, il convient bien. Pour un travail fin, choisissez plutôt le tilleul ou l’érable.</p>
<h2>Peut-on teinter le châtaignier&nbsp;?</h2>
<p><strong>Oui</strong>, mais à cause du tanin, certaines teintes pénètrent de façon inégale ou changent de couleur. Faites donc toujours d’abord un essai. Utilisez une teinte à l’eau ou une teinte à l’huile adaptée au bois dur.</p>
<p>Conseil&nbsp;: pour garder la couleur d’origine, choisissez une lasure transparente ou légèrement teintée avec filtre UV.</p>
<h2>Peut-on visser dans le châtaignier&nbsp;?</h2>
<p><strong>Oui</strong>, mais nous conseillons vivement de prépercer. Le bois est assez dur et souvent sous tension&nbsp;: sans préperçage, il peut se fendre. À l’extérieur, utilisez de préférence des <a href="/shop/houtschroeven/"><strong>vis à bois</strong></a> pour l’extérieur ou de l’<strong>inox</strong>, pour éviter la corrosion au contact du tanin.</p>
<h2>Conclusion</h2>
<p>Clôture, portillon ou meuble&nbsp;: avec le châtaignier, vous choisissez un matériau durable et plein de caractère. Chez <a href="/">Natuurhout</a>, vous trouvez une large gamme de <a href="/project/kastanjepalen/">piquets</a>, de <a href="/project/rasterwerk-kastanjehout/">ganivelles</a> et de <a href="/assortiment/poorten/">portillons</a>. <a href="/contact/">Écrivez-nous</a> pour un conseil ou un devis sans engagement.</p>`,
  },
  {
    nl: "/waarom-kastanjehout-de-perfecte-keuze-is-voor-jouw-omheining/",
    slug: "pourquoi-une-cloture-en-chataignier",
    title: "Pourquoi le châtaignier est le choix idéal pour votre clôture",
    summary: "Un matériau durable, naturel et presque sans entretien pour votre jardin\u00a0? Cinq questions fréquentes sur les clôtures en châtaignier.",
    date: "2025-06-23",
    image: { src: `${UP}/2025/06/Hekwerk-Natuurhout-750x330.jpg`, alt: "Ganivelles en châtaignier de Natuurhout" },
    minutes: 3,
    html: `
<p>Vous cherchez un matériau durable, naturel et facile d’entretien pour votre jardin&nbsp;? Voici pourquoi le châtaignier est si populaire pour les clôtures en Belgique.</p>
<h2>1. Le châtaignier convient-il aux clôtures&nbsp;?</h2>
<p>Absolument. Il est naturellement durable, robuste et plein de charme. Il contient beaucoup de tanin et résiste donc bien à l’humidité, aux insectes et aux moisissures. Aucun traitement chimique n’est nécessaire, ce qui en fait un choix écologique.</p>
<h2>2. Combien de temps dure un piquet en châtaignier&nbsp;?</h2>
<p>En moyenne <strong>10 à 15 ans</strong>, selon le sol. Choisissez des piquets écorcés et appointés&nbsp;: ils durent plus longtemps et se placent plus facilement. Vous pouvez aussi protéger le point faible du piquet avec un <a href="/project/postsaver-voor-palen/">Postsaver</a>.</p>
<h2>3. Combien de temps dure le châtaignier&nbsp;?</h2>
<p>Dans une utilisation extérieure normale, comme les <strong>clôtures et les portillons</strong>, le châtaignier dure en moyenne <strong>15 à 25 ans</strong>. S’il n’est pas en contact direct avec un sol humide, il peut durer encore plus longtemps, sans produits chimiques.</p>
<h2>4. Comment poser une clôture en châtaignier&nbsp;?</h2>
<ol>
<li><strong>Déterminez la ligne</strong> de votre clôture et marquez l’emplacement des piquets à distance égale (en général ±1,80 m).</li>
<li><strong>Creusez les trous</strong> (environ 60 cm de profondeur) et placez les <strong>piquets</strong>.</li>
<li>Prenez un <strong>rouleau de ganivelles</strong> et fixez-le aux piquets avec des <strong>vis à bois</strong>.</li>
<li>Veillez à ce que la clôture soit bien tendue, pour une finition belle et solide.</li>
</ol>
<p>Conseil&nbsp;: utilisez une bêche comme levier entre le piquet et les lattes pour bien tendre la clôture. Lisez aussi notre <a href="/tipsenideeen/kastanje-hekwerk-en-poort-plaatsen/">guide de pose étape par étape</a>.</p>
<h2>5. Le châtaignier est-il un bois dur&nbsp;?</h2>
<p>Oui, c’est un <strong>bois dur européen</strong>, comparable au chêne en durabilité. Il appartient à la classe de durabilité 2&nbsp;: il résiste à l’extérieur sans traitement.</p>
<h2>Pourquoi Natuurhout&nbsp;?</h2>
<p>Vous trouvez chez nous une large gamme de <a href="/project/kastanjepalen/">piquets</a>, de <a href="/project/rasterwerk-kastanjehout/">ganivelles</a> et de <a href="/assortiment/poorten/">portillons</a> en châtaignier, issus de forêts européennes gérées durablement. Un conseil ou un devis&nbsp;? <a href="/contact/">Écrivez-nous</a>, nous vous aidons volontiers.</p>`,
  },
  {
    nl: "/voorbeeld-hangsluitwerk-franse-poorten/",
    slug: "ferrures-et-fermetures-exemples",
    title: "Ferrures et fermetures de portillons en châtaignier\u00a0: exemples",
    summary: "Les deux fermetures que nous proposons pour les portillons en châtaignier, et des photos de ferrures posées.",
    date: "2020-10-09",
    image: { src: `${UP}/2020/10/PC230104.jpg`, alt: "Fermeture posée sur un portillon en châtaignier" },
    minutes: 1,
    html: `
<p>Nous proposons deux types de fermetures. La <strong>fermeture à nez</strong> s’utilise en général pour les portillons de 1,50 m et 1,80 m de haut. La <strong>fermeture à tige</strong> s’utilise pour les autres portillons.</p>
<p>Avec nos <a href="/project/franse-poorten/">portillons en châtaignier</a>, les ferrures et la fermeture sont comprises. Vous pouvez aussi les <a href="/shop/beslag-hang-sluitwerk/">commander séparément</a>.</p>
<p>Cliquez sur une photo pour l’agrandir.</p>`,
    photos: [
      { src: `${UP}/2020/10/Tuinheksluiting-met-neus.jpg`, alt: "Fermeture à nez" },
      { src: `${UP}/2020/10/Heksluiting-met-pen.jpeg`, alt: "Fermeture à tige" },
      { src: `${UP}/2020/10/PC230105.jpg`, alt: "Exemple de ferrures posées" },
      { src: `${UP}/2020/10/Slotje-Poort-scaled.jpg`, alt: "Fermeture sur un portillon" },
      { src: `${UP}/2020/10/Grondgrendel-poort.jpg`, alt: "Tige de sol sur un portail" },
      { src: `${UP}/2020/10/Kastanje-poort-slotje-scaled.jpg`, alt: "Fermeture sur un portillon en châtaignier" },
      { src: `${UP}/2020/10/IMG_6371-scaled.jpg`, alt: "Exemple de ferrures posées" },
      { src: `${UP}/2020/10/IMG_6367-scaled.jpg`, alt: "Exemple de ferrures posées" },
      { src: `${UP}/2020/10/1-slot-poort-scaled.jpg`, alt: "Fermeture sur un portillon" },
    ],
  },
  {
    nl: "/tamme-kastanje/",
    slug: "le-chataignier",
    title: "Le châtaignier\u00a0: origine, caractéristiques et usages",
    summary: "D’où vient le châtaignier (Castanea sativa), comment le reconnaître et à quoi servent son bois et ses fruits\u00a0?",
    date: "2014-03-21",
    image: { src: `${UP}/2016/01/2.jpg`, alt: "Clôture en châtaignier dans un jardin" },
    minutes: 4,
    html: `
<p>Après un été chaud, vous pouvez trouver en forêt des bogues de châtaignier bien remplies. Ce n’est pas toujours le cas chez nous, car l’arbre a besoin de beaucoup de soleil pour faire mûrir ses fruits. Une fois mûres, les bogues épineuses s’ouvrent et tombent.</p>
<p>La châtaigne ressemble au marron d’Inde, mais les deux arbres ne sont pas apparentés. Le châtaignier est de la famille du hêtre et du chêne et peut atteindre 200 à 300 ans dans de bonnes conditions. Dans le sud de l’Europe, il existe d’énormes exemplaires, de plus de 20 m de circonférence. Le plus ancien et le plus grand se trouve en Sicile, sur les pentes de l’Etna. On estime son âge à 2000 ans au moins.</p>
<h2>Origine</h2>
<p>Le châtaignier est originaire du sud de l’Europe, d’Afrique du Nord et d’Asie occidentale. Il y pousse dans des régions aux étés chauds et aux hivers doux, le plus souvent sur des sols siliceux. Au nord des Alpes, il est cultivé depuis longtemps et s’est souvent répandu dans la nature.</p>
<p>On a longtemps pensé que les Romains l’avaient apporté dans le nord de l’Europe. Selon des recherches plus récentes, il y poussait déjà vers 200 avant notre ère, sans doute grâce aux Celtes. Plus tard, les Romains l’ont cultivé de plus en plus pour nourrir leurs légions. Au Moyen Âge, on le plantait dans les jardins des abbayes.</p>
<p>En Amérique du Nord, les grandes forêts de châtaigniers d’Amérique (Castanea dentata) ont presque disparu à cause du chancre du châtaignier.</p>
<h2>Son nom</h2>
<p>Le châtaignier doit probablement son nom à la ville grecque de <strong>Kastanéia</strong>, dans le Pont, une région historique au bord de la mer Noire, où on le cultivait à grande échelle. Les Romains en ont fait <strong>Castanea</strong>. Le mot <em>sativa</em> signifie «&nbsp;cultivé&nbsp;».</p>
<h2>Comment le reconnaître</h2>
<p>Le châtaignier se reconnaît à ses longues feuilles lancéolées à grosses dents, vert foncé brillant au-dessus et un peu plus claires en dessous. Les fleurs mâles forment de longs chatons dressés, avec les fleurs femelles à leur base. Coléoptères, mouches et abeilles les pollinisent.</p>
<p>Les fruits sont brun brillant et le plus souvent réunis par trois dans une bogue épineuse qui s’ouvre en quatre. Les épines les protègent des oiseaux et des écureuils. L’arbre a souvent plusieurs troncs.</p>
<h2>Variétés</h2>
<p>La plupart des châtaigniers sont trop grands pour un petit jardin. Il existe des variétés plus petites, souvent à feuillage panaché, ce qui freine la croissance&nbsp;: ‘Argenteovariegata’ a des feuilles bordées de blanc, ‘Variegata’ de jaune. ‘Asplenifolia’ a des feuilles profondément découpées. Castanea henryi, originaire de Chine, résiste au chancre. Il existe aussi des arbres greffés qui donnent de plus gros fruits, le plus souvent un seul par bogue.</p>
<h2>Usages</h2>
<p>Le bois de châtaignier résiste très bien à l’humidité, comme le chêne. Il convient parfaitement aux meubles de jardin, aux ponts, aux piquets, aux vignes et aux tonneaux. Autrefois, on appelait la châtaigne «&nbsp;la pomme de terre des pauvres&nbsp;». Écureuils, geais, corneilles, souris et sangliers en raffolent aussi et aident l’arbre à se répandre.</p>
<p>En Italie, la récolte des châtaignes (la <em>castagnatura</em>) va du 29 septembre, jour de la Saint-Michel, au 11 novembre, jour de la Saint-Martin. Pendant des siècles, surtout en montagne, la châtaigne a protégé la population de la faim quand les récoltes de céréales étaient mauvaises.</p>
<p>Les abeilles tirent des fleurs un miel foncé et savoureux, qui reste longtemps liquide. En automne et en hiver, on vend des marrons grillés dans les rues de Vienne, de Zurich et de Paris. En Ardèche, on en fait la crème de marrons, en dessert ou à tartiner.</p>
<p>Lisez aussi <a href="/kastanjes-bewaren/">comment conserver et préparer les châtaignes</a>.</p>`,
  },
  {
    nl: "/waarom-is-kastanjehout-zo-ecologisch/",
    slug: "chataignier-bois-ecologique",
    title: "Pourquoi le châtaignier est-il si écologique\u00a0?",
    summary: "Naturellement durable, européen et issu de taillis qui se renouvellent\u00a0: pourquoi le châtaignier est un choix écologique.",
    date: "2014-03-21",
    image: { src: `${UP}/2014/03/kastanjeindelucht-283_jUNEI12t-600-600_500_500.jpg`, alt: "Châtaignier vu d’en bas" },
    minutes: 2,
    html: `
<p>Dans les taillis du Limousin, en France, une <strong>ancienne culture</strong> reprend vie. Depuis des siècles, les habitants de cette région au sud de Limoges utilisent le bois de châtaignier à toutes sortes de fins.</p>
<p>Les paysans en faisaient des piquets de prairie. Les <strong>feuillardiers</strong> fendaient le bois en longues lamelles pour les paniers et les sièges. Les <strong>tonneliers</strong> livraient des tonneaux aux vignerons du Bordelais.</p>
<p>Avec l’industrialisation, cet artisanat s’est perdu et les taillis risquaient l’abandon. Plusieurs entreprises se sont alors spécialisées dans les piquets de jardin, les tuteurs, les portillons et les fameux <strong>treillages</strong>&nbsp;: des clôtures en châtaignier au mètre.</p>
<h2>Durable sans traitement chimique</h2>
<p>Le châtaignier coupé en hiver est si durable qu’on peut l’utiliser au jardin sans traitement chimique. Grâce à sa teneur exceptionnelle en tanin (7 à 10&nbsp;% du poids sec), il <strong>résiste naturellement à l’humidité et aux moisissures</strong>. Comme certains bois tropicaux, il appartient à la <strong>classe de durabilité 2</strong>.</p>
<p>C’est donc une excellente alternative aux bois tropicaux et aux résineux traités chimiquement, par exemple au CCA (cuivre, chrome et arsenic). Ce produit est toxique, et l’arsenic qui s’en échappe est nocif pour l’homme, pour les plantes et pour les animaux utiles comme le ver de terre.</p>
<h2>Une forêt qui se renouvelle</h2>
<p>Les taillis de châtaigniers se renouvellent sans cesse&nbsp;: après la coupe, de nouvelles pousses sortent de la souche et donnent du bois après quelques années. Les châtaigniers poussent en outre sur des sols difficiles à exploiter pour d’autres cultures. Dans le parc naturel régional Périgord-Limousin, on travaille avec des machines forestières spéciales, pour abîmer le moins possible le sol et la forêt.</p>
<p>C’est pourquoi nous aimons tant le châtaignier&nbsp;: naturellement durable, européen et récolté dans le respect de la forêt.</p>
<p><em>Source&nbsp;: Ecomat</em></p>`,
  },
  {
    nl: "/tips-duurzaam-houtgebruik-in-tuin/",
    slug: "bois-durable-au-jardin",
    title: "Bien utiliser le bois au jardin",
    summary: "Quel bois choisir pour le jardin, à quels labels faire attention et comment l’entretenir\u00a0: huit conseils pratiques.",
    date: "2013-12-03",
    image: { src: `${UP}/2016/01/IMG_0392-750x330.jpg`, alt: "Clôture en châtaignier dans un jardin" },
    minutes: 3,
    html: `
<h2>Choisissez un bois européen durable</h2>
<p>Pour du bois qui doit tenir plus de dix ans au jardin, choisissez de préférence le robinier, le châtaignier, le chêne ou le mélèze. C’est surtout important pour le bois en contact avec le sol. Pour une palissade, prenez un bois durable pour les poteaux et le cadre&nbsp;; les parties qui ne touchent pas le sol peuvent être dans un bois moins durable. Et si vous savez que le bac à sable disparaîtra après cinq ans, un bois durable n’est pas nécessaire.</p>
<h2>Pensez aussi au bois européen pour les meubles de jardin</h2>
<p>Les meubles en chêne, en châtaignier ou en robinier sont de bonne qualité et de plus en plus faciles à trouver. Le teck ou un autre bois tropical n’est donc pas la seule option.</p>
<h2>Travaillez le robinier avec de l’inox</h2>
<p>Le robinier fait vite rouiller les vis ordinaires. Avec des vis en inox, le bois reste plus beau et votre construction dure plus longtemps. Le robinier est aussi très dur&nbsp;: des mèches et des lames pour bois dur ne sont pas un luxe. En échange, il dure beaucoup plus longtemps que la plupart des autres bois, sans imprégnation.</p>
<h2>Regardez les labels (FSC, PEFC)</h2>
<p>Ces labels indiquent que le bois provient de forêts gérées durablement. Ils ne disent rien sur la qualité du bois ni sur ce qui s’est passé après la coupe. Vérifiez donc aussi comment il a été traité&nbsp;: il existe par exemple de l’épicéa imprégné avec un label FSC.</p>
<h2>Évitez le bois imprégné aux sels métalliques</h2>
<p>Il libère des métaux lourds dans l’environnement. Si vous choisissez la bonne essence, l’imprégnation n’est pas nécessaire. Le bois imprégné dure même souvent moins longtemps que les essences durables.</p>
<h2>Regardez d’où vient le bois</h2>
<p>Plus il vient de près, moins le transport pèse sur l’environnement. Pourquoi aller chercher loin ce que l’on produit très bien ici&nbsp;?</p>
<h2>Ne gaspillez pas</h2>
<p>Achetez la bonne dimension et la bonne quantité. Avec notre <a href="/calculator/">calculateur</a>, vous savez exactement ce qu’il vous faut pour votre clôture.</p>
<h2>Entretenez et triez</h2>
<p>Pour l’entretien, utilisez des produits naturels comme l’huile de lin et la cire naturelle. Ne brûlez jamais vous-même du bois imprégné ou peint&nbsp;: apportez-le au parc à conteneurs.</p>`,
  },
  {
    nl: "/kastanjes-bewaren/",
    slug: "conserver-les-chataignes",
    title: "Conserver les châtaignes\u00a0: elles restent bonnes plus longtemps",
    summary: "Combien de temps se conservent les châtaignes, au frigo ou au congélateur\u00a0? Et comment les choisir, les griller et les cuire\u00a0?",
    date: "2013-12-03",
    image: { src: "/fotos/kastanje-hekwerk-weide.jpg", alt: "Ganivelles en jeune châtaignier, posées le long d’une pelouse" },
    minutes: 5,
    html: `
<p>Chez Natuurhout, tout tourne autour du bois&nbsp;: piquets, clôtures et portillons en châtaignier, noisetier, chêne et robinier. Un article sur les châtaignes est donc un petit détour. Mais quand on travaille toute l’année le châtaignier, on ne peut pas ignorer ses fruits en automne. Voici ce que nous savons sur leur conservation et leur préparation, avec à la fin quelques mots sur le bois.</p>
<h2>D’abord ceci&nbsp;: châtaigne ou marron d’Inde&nbsp;?</h2>
<p>Tous les «&nbsp;marrons&nbsp;» ne se mangent pas. Voici comment les distinguer&nbsp;:</p>
<ul>
<li><strong>La châtaigne (comestible)&nbsp;:</strong> une bogue couverte de longues épines fines, comme un petit hérisson, avec le plus souvent deux ou trois fruits. Le fruit est assez plat et se termine par une pointe avec une petite houppe.</li>
<li><strong>Le marron d’Inde (non comestible)&nbsp;:</strong> une bogue verte avec quelques épines courtes et épaisses, et le plus souvent un seul gros fruit rond et brillant, sans pointe. Les marrons d’Inde sont légèrement toxiques et peuvent provoquer des maux de ventre et des vomissements.</li>
</ul>
<p>Un doute&nbsp;? Alors ne les mangez pas.</p>
<h2>Choisir de bonnes châtaignes</h2>
<p>Des châtaignes fraîches sont fermes et lourdes, avec une peau brillante et sans trous. Un test pratique&nbsp;: mettez-les dans un bol d’eau. Celles qui flottent sont le plus souvent desséchées ou véreuses&nbsp;: jetez-les.</p>
<h2>Conserver les châtaignes</h2>
<p>Les châtaignes semblent solides, mais elles sont fragiles. Elles contiennent beaucoup d’eau et d’amidon et peuvent vite moisir ou se dessécher.</p>
<ul>
<li><strong>Fraîches, avec la peau, à température ambiante&nbsp;:</strong> environ une semaine, dans un endroit frais, sec et aéré. Utilisez un sac en papier ou un filet, pas de plastique fermé.</li>
<li><strong>Fraîches, avec la peau, au frigo&nbsp;:</strong> deux à trois semaines, dans un sac en papier ou un sachet perforé. Elles doivent pouvoir respirer, sinon elles moisissent.</li>
<li><strong>Épluchées ou cuites&nbsp;:</strong> trois à quatre jours au frigo, dans une boîte hermétique. Elles ne prennent ainsi pas l’odeur d’autres aliments.</li>
<li><strong>Au congélateur&nbsp;:</strong> faites-les d’abord cuire ou griller brièvement, épluchez-les et congelez-les en portions. Elles se conservent six à neuf mois, mais sont meilleures dans les six mois. Vous pouvez en général les cuire ou les griller sans les décongeler. Si vous les décongelez, faites-le au frigo, emballage ouvert, pour laisser l’humidité s’échapper.</li>
<li><strong>Séchées&nbsp;:</strong> elles se gardent des mois au sec, dans une boîte fermée. Laissez-les tremper une nuit dans l’eau avant de les utiliser.</li>
</ul>
<h2>Préparer et manger les châtaignes</h2>
<p>Entaillez toujours d’abord la peau du côté bombé. Sinon, la châtaigne peut éclater sous l’effet de la vapeur.</p>
<ul>
<li><strong>Griller&nbsp;:</strong> environ 20 à 30 minutes au four à 200&nbsp;°C, ou dans une poêle à trous au-dessus du feu. Épluchez-les encore chaudes&nbsp;: la peau s’enlève alors le plus facilement.</li>
<li><strong>Cuire à l’eau&nbsp;:</strong> 15 à 25 minutes, jusqu’à ce qu’elles soient tendres.</li>
</ul>
<p>Chez nous, on les sert surtout en accompagnement, par exemple avec des choux de Bruxelles, du gibier ou de la volaille. Elles sont aussi délicieuses en farce ou en purée, et dans des desserts comme une mousse, une tarte ou le classique Mont-Blanc. En France, la <em>crème de marrons</em> est un grand classique sur les crêpes.</p>
<p>La châtaigne est plutôt un fruit riche en amidon qu’une noix typique. Elle contient environ deux fois plus de glucides que la pomme de terre et beaucoup moins de graisses que les autres fruits à coque. Moulue, elle donne une farine légèrement sucrée et sans gluten, pour le pain, les crêpes ou le <em>castagnaccio</em> italien. Dans les montagnes du sud de l’Europe, elle a été pendant des siècles un aliment de base, et l’on appelait même le châtaignier «&nbsp;l’arbre à pain&nbsp;».</p>
<h2>Et les histoires sur les varices&nbsp;?</h2>
<p>On lit parfois que le marron aide contre les varices ou une mauvaise circulation. Il s’agit d’extraits du <strong>marronnier d’Inde</strong>, un tout autre arbre que le châtaignier. Ce n’est pas non plus une raison de manger des marrons d’Inde. En cas de problème, demandez conseil à votre médecin ou à votre pharmacien.</p>
<h2>De l’arbre au jardin&nbsp;: le bois de châtaignier</h2>
<p>Nous voici dans notre métier. Le châtaignier donne l’un des plus beaux bois pour l’extérieur. C’est un bois dur de la famille du chêne, et il lui ressemble tellement qu’on les confond souvent.</p>
<p>Il est naturellement plein de tanin. Il est donc durable sans traitement chimique et appartient à la classe de durabilité 2. Le châtaignier est traditionnellement exploité en taillis&nbsp;: les arbres sont coupés tous les 15 à 25 ans et repoussent ensuite d’eux-mêmes. C’est une vraie matière première renouvelable. Ces jeunes troncs n’ont qu’une mince couche d’aubier et se composent presque entièrement de bois de cœur durable. Les vieux troncs épais sont plus sensibles à la roulure&nbsp;; c’est pourquoi nous travaillons surtout avec du jeune châtaignier.</p>
<p>Hors sol, le châtaignier dure chez nous 15 à 25 ans. Saviez-vous qu’on l’utilise aussi pour les tonnelets du véritable <em>Aceto Balsamico Tradizionale</em> de Modène&nbsp;? Le vinaigre y mûrit pendant des années dans une série de tonnelets de bois différents, dont le châtaignier, le chêne et le cerisier.</p>
<p><strong>Envie de châtaignier dans votre jardin&nbsp;?</strong> Découvrez nos <a href="/project/rasterwerk-kastanjehout/">ganivelles</a>, nos <a href="/project/kastanjepalen/">piquets</a> et nos <a href="/project/franse-poorten/">portillons</a>, ou demandez un <a href="/offerte-aanvragen/">devis</a> sans engagement.</p>`,
  },
];

export const tipHref = (tip: FrenchTip) => `/fr/conseils/${tip.slug}/`;
