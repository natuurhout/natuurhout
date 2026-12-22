import type { Metadata } from "next";
import Link from "next/link";
import CookieSettingsLink from "@/components/CookieSettingsLink";
import LegalPage from "@/components/LegalPage";
import { siteUrl } from "@/lib/site";

/* The cookiebeleid in French (src/app/(nl)/cookiebeleid-eu/), part by part: change both together. */
export const metadata: Metadata = {
  title: "Politique de cookies | Natuurhout",
  description: "Quels cookies natuurhout.be utilise, à quoi ils servent, combien de temps ils restent et comment modifier votre choix.",
  alternates: { canonical: `${siteUrl}/fr/cookies/` },
};

const button =
  "inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-deep";

const head = (
  <thead>
    <tr><th>Nom</th><th>Utilité</th><th>Durée</th></tr>
  </thead>
);

export default function FrenchCookiePolicy() {
  return (
    <LegalPage
      lang="fr"
      path="/cookiebeleid-eu/"
      heading="Politique de cookies (UE)"
      intro={
        <>
          <p>
            Natuurhout n’utilise que ce qui est nécessaire au fonctionnement du site web. Nous ne plaçons des cookies statistiques et marketing que si
            vous y consentez, et vous pouvez toujours modifier votre choix.
          </p>
          <p className="mt-4">
            <CookieSettingsLink className={button} label="Modifier mes paramètres des cookies" />
          </p>
        </>
      }
    >
      <h2>Que sont les cookies&nbsp;?</h2>
      <p>
        Un cookie est un petit fichier qu’un site web conserve dans votre navigateur. Un site web peut aussi enregistrer des données dans votre
        navigateur même («&nbsp;stockage local&nbsp;»). Dans cette politique, nous appelons tout cela des cookies.
      </p>

      <h2>Nécessaires (toujours actifs)</h2>
      <p>
        Sans ces données, le site web ne fonctionne pas comme vous l’attendez. Elles restent dans votre navigateur et nous ne les utilisons pas pour
        vous suivre.
      </p>
      <table>
        {head}
        <tbody>
          <tr><td>nh-consent-v1</td><td>Retient votre choix de cookies, pour ne pas vous le redemander à chaque page.</td><td>Jusqu’à ce que vous le modifiiez ou effaciez les données de votre navigateur</td></tr>
          <tr><td>natuurhout-winkelmandje-v1</td><td>Conserve le contenu de votre panier.</td><td>Jusqu’à ce que vous commandiez, vidiez le panier ou effaciez les données de votre navigateur</td></tr>
          <tr><td>__cf_bm (Cloudflare)</td><td>Peut être placé par notre hébergeur Cloudflare pour protéger le site web contre les robots et les abus.</td><td>30 minutes</td></tr>
        </tbody>
      </table>

      <h2>Statistiques (uniquement avec votre consentement)</h2>
      <p>
        Avec Google Analytics 4, chargé via Google Tag Manager, nous voyons comment le site web est utilisé&nbsp;: quelles pages sont consultées et
        comment les visiteurs arrivent chez nous. Cela nous permet d’améliorer le site web.
      </p>
      <table>
        {head}
        <tbody>
          <tr><td>_ga</td><td>Distingue les visiteurs pour les statistiques.</td><td>2 ans</td></tr>
          <tr><td>_ga_*</td><td>Suit la visite pour les statistiques.</td><td>2 ans</td></tr>
        </tbody>
      </table>

      <h2>Marketing (uniquement avec votre consentement)</h2>
      <p>
        Avec le Meta Pixel (Facebook et Instagram), nous mesurons si nos publicités fonctionnent et pouvons les adapter aux personnes qui ont visité
        notre site web. Des mesures publicitaires de Google peuvent aussi être chargées via Google Tag Manager.
      </p>
      <table>
        {head}
        <tbody>
          <tr><td>_fbp</td><td>Reconnaît votre navigateur pour mesurer et afficher des publicités.</td><td>3 mois</td></tr>
          <tr><td>_fbc</td><td>Retient par quelle publicité vous êtes arrivé sur le site web.</td><td>3 mois</td></tr>
        </tbody>
      </table>
      <p>
        Lisez aussi la politique de confidentialité de{" "}
        <a href="https://policies.google.com/privacy?hl=fr" target="_blank" rel="noopener">Google</a> et de{" "}
        <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener">Meta</a>.
      </p>

      <h2>Paiement</h2>
      <p>
        Si vous payez en ligne, vous allez sur la page de paiement sécurisée de MultiSafepay. Celle-ci y place ses propres cookies nécessaires&nbsp;;
        voir la <a href="https://www.multisafepay.com/nl/privacy" target="_blank" rel="noopener">politique de confidentialité de MultiSafepay</a> (en
        néerlandais).
      </p>

      <h2>Liens vers d’autres sites web</h2>
      <p>
        Si vous cliquez sur un lien vers WhatsApp, Facebook, Instagram, YouTube ou Google Maps, par exemple, les cookies et la politique de
        confidentialité de ce site web s’y appliquent. Sur natuurhout.be même, nous n’intégrons ni vidéos ni cartes de tiers.
      </p>

      <h2>Modifier votre choix ou effacer les cookies</h2>
      <p>
        Cliquez sur{" "}
        <CookieSettingsLink className="font-medium text-accent-deep underline underline-offset-2 hover:text-ink" label="Paramètres des cookies" />{" "}
        (aussi en bas de chaque page) pour donner ou retirer votre consentement. Vous pouvez aussi effacer les cookies et le stockage local dans les
        paramètres de votre navigateur&nbsp;; votre panier est alors vide.
      </p>
      <p>
        Vous en saurez plus sur la manière dont nous traitons vos données dans notre{" "}
        <Link href="/fr/confidentialite/">déclaration de confidentialité</Link>. Retour à la <Link href="/fr/">page d’accueil</Link>.
      </p>
    </LegalPage>
  );
}
