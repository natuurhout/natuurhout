import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { CompanyBlock } from "@/components/LegalPage";
import { siteUrl } from "@/lib/site";

/* The privacyverklaring in French (src/app/(nl)/privacyverklaring/), part by part: change both together. */
const TITLE = "Déclaration de confidentialité | Natuurhout";
const DESCRIPTION = "Quelles données Natuurhout conserve à votre sujet, pourquoi, combien de temps, avec qui nous les partageons et quels sont vos droits.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${siteUrl}/fr/confidentialite/` },
};

export default function FrenchPrivacy() {
  return (
    <LegalPage
      lang="fr"
      path="/privacyverklaring/"
      heading="Déclaration de confidentialité"
      intro={
        <p>
          Vous lisez ici quelles données Natuurhout conserve à votre sujet, pourquoi, combien de temps, avec qui nous les partageons et quels sont vos
          droits.
        </p>
      }
    >
      <h2>Qui est responsable&nbsp;?</h2>
      <CompanyBlock lang="fr" />
      <p>Pour toute question sur vos données, vous pouvez toujours écrire à info@natuurhout.be.</p>

      <h2>Quelles données nous traitons</h2>
      <ul>
        <li><strong>Coordonnées&nbsp;:</strong> nom, adresse e-mail, numéro de téléphone ou de GSM.</li>
        <li><strong>Adresse&nbsp;:</strong> adresse de livraison, ou code postal et commune pour calculer les frais de livraison.</li>
        <li><strong>Données d’entreprise</strong> si vous demandez une facture au nom d’une entreprise&nbsp;: nom de l’entreprise et numéro de TVA.</li>
        <li><strong>Votre demande ou commande&nbsp;:</strong> les produits, quantités, prix, remarques et photos que vous envoyez.</li>
        <li><strong>Paiement&nbsp;:</strong> le montant, le mode de paiement et la réussite ou non du paiement. Lors d’un paiement en ligne, vous n’indiquez vos données de carte ou de banque que chez MultiSafepay&nbsp;; elles ne nous parviennent pas. En cas de virement, nous voyons le paiement sur notre compte.</li>
        <li><strong>Données techniques&nbsp;:</strong> votre adresse IP et les données de votre navigateur, que notre hébergeur conserve brièvement pour sécuriser le site web et empêcher les abus (comme le spam).</li>
        <li><strong>Nombre de visiteurs&nbsp;:</strong> nous comptons de manière anonyme combien de personnes visitent le site web et quelles pages elles consultent, sans cookies et sans conserver votre adresse IP. Un visiteur n’est reconnu que le jour même, grâce à un code qui change chaque jour&nbsp;; ensuite, ce code ne peut plus être relié à vous.</li>
        <li><strong>Utilisation du site web</strong> dans Google Analytics et Meta&nbsp;: uniquement si vous autorisez les cookies statistiques ou marketing (voir notre <Link href="/cookiebeleid-eu/">politique de cookies</Link>, en néerlandais).</li>
      </ul>
      <p>Nous ne demandons pas de données sensibles et ne créons pas de comptes d’utilisateur.</p>

      <h2>Pourquoi et sur quelle base</h2>
      <table>
        <thead>
          <tr><th>Finalité</th><th>Base juridique</th></tr>
        </thead>
        <tbody>
          <tr><td>Répondre à votre question ou demande de devis et en assurer le suivi</td><td>À votre demande, avant un contrat</td></tr>
          <tr><td>Exécuter votre commande&nbsp;: confirmer, traiter le paiement, préparer, livrer ou remettre au retrait, facturer</td><td>Exécution du contrat</td></tr>
          <tr><td>Vous appeler ou vous écrire au sujet de la livraison (c’est pourquoi nous demandons un numéro de GSM pour une livraison)</td><td>Exécution du contrat</td></tr>
          <tr><td>Conserver les factures et la comptabilité</td><td>Obligation légale</td></tr>
          <tr><td>Gestion des clients&nbsp;: savoir ce que vous avez déjà commandé si vous nous recontactez</td><td>Intérêt légitime</td></tr>
          <tr><td>Sécuriser le site web et empêcher le spam</td><td>Intérêt légitime</td></tr>
          <tr><td>Compter les visiteurs de manière anonyme (nombre, pages consultées, provenance), sans cookies</td><td>Intérêt légitime</td></tr>
          <tr><td>Statistiques sur l’utilisation du site web (Google Analytics)</td><td>Votre consentement (cookies statistiques)</td></tr>
          <tr><td>Mesurer et adapter nos publicités (Meta Pixel)</td><td>Votre consentement (cookies marketing)</td></tr>
        </tbody>
      </table>
      <p>
        Nous ne vous envoyons ni publicité ni newsletter sans votre consentement, et nous ne prenons aucune décision qui serait prise uniquement par
        un ordinateur.
      </p>

      <h2>Avec qui nous partageons des données</h2>
      <p>Nous ne vendons jamais vos données. Nous travaillons avec les parties suivantes, qui traitent vos données uniquement pour nous&nbsp;:</p>
      <ul>
        <li><strong>Cloudflare&nbsp;:</strong> l’hébergement du site web, la base de données sécurisée dans laquelle nous conservons les demandes et les commandes, et l’envoi des e-mails de confirmation.</li>
        <li><strong>Microsoft (Microsoft 365)&nbsp;:</strong> notre boîte mail, où arrivent vos e-mails et vos demandes.</li>
        <li><strong>MultiSafepay&nbsp;:</strong> les paiements en ligne (Bancontact, cartes, KBC/CBC, Belfius, iDEAL).</li>
        <li><strong>iBanFirst&nbsp;:</strong> notre compte bancaire, sur lequel arrivent les virements.</li>
        <li><strong>Google</strong> (Tag Manager et Analytics) et <strong>Meta</strong> (Pixel)&nbsp;: uniquement si vous autorisez les cookies à cet effet.</li>
        <li><strong>WhatsApp</strong> (Meta)&nbsp;: uniquement si vous nous contactez vous-même via WhatsApp.</li>
        <li><strong>Notre comptable</strong> et, si la loi l’exige, les autorités (par exemple l’administration fiscale).</li>
      </ul>
      <p>
        Certaines de ces parties peuvent aussi traiter des données en dehors de l’Espace économique européen, par exemple aux États-Unis. Cela se fait
        uniquement avec les garanties exigées par la législation sur la vie privée (RGPD), comme le cadre de protection des données UE-États-Unis ou
        les clauses contractuelles types de la Commission européenne.
      </p>

      <h2>Combien de temps nous conservons les données</h2>
      <p>
        Nous ne conservons pas les données plus longtemps que nécessaire, et aussi longtemps que la loi l’exige. Le délai dépend du document et se
        compte à partir de la date qui y figure.
      </p>
      <table>
        <thead>
          <tr><th>Quoi</th><th>Date du document</th><th>Durée de conservation</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>Question ou demande de devis (formulaire de contact, calculateur, devis, e-mail, WhatsApp)</td>
            <td>Date de votre demande&nbsp;; un devis est valable 14 jours à partir de sa date (conditions générales, art. 2)</td>
            <td>Jusqu’à 2 ans après le dernier contact, afin de pouvoir poursuivre lors d’une question ou d’une commande ultérieure. Si la demande devient une commande, le délai ci-dessous s’applique.</td>
          </tr>
          <tr>
            <td>Commande et confirmation de commande</td>
            <td>Date de commande&nbsp;; la confirmation mentionne l’échéance du paiement (8 jours en règle générale)</td>
            <td>Avec la facture (voir ci-dessous). Une commande qui expire ou est annulée sans facture&nbsp;: jusqu’à 2 ans après l’annulation.</td>
          </tr>
          <tr>
            <td>Facture et note de crédit, avec les données qui y figurent (nom, adresse, éventuellement entreprise et numéro de TVA)</td>
            <td>Date de la facture</td>
            <td>
              10 ans, à compter du 1er janvier de l’année suivant la date de la facture. Une facture du 20 novembre 2026 est donc conservée jusqu’au 31
              décembre 2036 inclus. C’est le délai légal de conservation fiscale (art. 60 du Code de la TVA et art. 315 du CIR 92, depuis 2023)&nbsp;;
              nous conservons la comptabilité elle-même au moins 7 ans.
            </td>
          </tr>
          <tr>
            <td>Données de paiement (montant, mode de paiement, statut)</td>
            <td>Date du paiement</td>
            <td>Comme la facture à laquelle elles se rapportent.</td>
          </tr>
          <tr>
            <td>Nombre anonyme de visiteurs</td>
            <td>Date de votre visite</td>
            <td>90 jours&nbsp;; ensuite, seuls les totaux par jour subsistent. Le code du jour qui reconnaît un visiteur est effacé après ce jour.</td>
          </tr>
          <tr>
            <td>Statistiques (Google Analytics)</td>
            <td>Date de votre visite</td>
            <td>Selon le délai de conservation dans Google Analytics (2 à 14 mois)&nbsp;; le cookie _ga lui-même expire après 2 ans.</td>
          </tr>
          <tr>
            <td>Votre choix de cookies et votre panier</td>
            <td>-</td>
            <td>Dans votre propre navigateur, jusqu’à ce que vous les modifiiez ou les effaciez (voir la <Link href="/cookiebeleid-eu/">politique de cookies</Link>, en néerlandais).</td>
          </tr>
        </tbody>
      </table>
      <p>
        Après ce délai, nous effaçons ou anonymisons les données. Les données que la loi nous oblige à conserver ne sont utilisées pendant ce temps que
        pour cette obligation légale et pour la garantie légale sur votre achat.
      </p>

      <h2>Vos droits</h2>
      <p>Vous avez le droit&nbsp;:</p>
      <ul>
        <li>de consulter vos données et d’en recevoir une copie&nbsp;;</li>
        <li>de faire corriger des données inexactes&nbsp;;</li>
        <li>de faire effacer vos données, si nous n’en avons plus besoin ou si la loi ne nous oblige plus à les conserver&nbsp;;</li>
        <li>de faire limiter le traitement ou de vous y opposer&nbsp;;</li>
        <li>de recevoir vos données dans un fichier courant ou de les faire transmettre à un tiers (portabilité)&nbsp;;</li>
        <li>de retirer à tout moment votre consentement aux cookies, via le bouton «&nbsp;Paramètres des cookies&nbsp;» en bas de chaque page.</li>
      </ul>
      <p>
        Vous lirez comment faire sur la page <Link href="/verzoek-toegang-tot-data/">demande d’accès à vos données</Link> (en néerlandais), ou
        écrivez-nous simplement à info@natuurhout.be. Nous répondons dans un délai d’un mois, et c’est gratuit.
      </p>
      <p>
        Si vous n’êtes pas satisfait de la manière dont nous traitons vos données, faites-le-nous d’abord savoir. Vous pouvez aussi introduire une
        plainte auprès de l’
        <a href="https://www.autoriteprotectiondonnees.be" target="_blank" rel="noopener">Autorité de protection des données</a>, Rue de la Presse 35,
        1000 Bruxelles.
      </p>

      <h2>Sécurité</h2>
      <p>
        Le site web fonctionne uniquement via une connexion sécurisée (https). Les demandes et les commandes se trouvent dans une base de données
        protégée&nbsp;; seuls les collaborateurs de Natuurhout y ont accès, après s’être identifiés avec un code à usage unique reçu par e-mail. Les
        paiements en ligne passent par la page de paiement sécurisée de MultiSafepay.
      </p>

      <h2>Enfants</h2>
      <p>
        Notre site web n’est pas destiné aux enfants de moins de 16 ans. Si vous pensez que nous détenons sans autorisation des données d’un mineur,
        écrivez-nous et nous les effacerons.
      </p>

      <h2>Modifications</h2>
      <p>
        Si quelque chose change dans la manière dont nous traitons les données, nous adaptons cette déclaration. La date en haut de la page indique la
        dernière modification.
      </p>
    </LegalPage>
  );
}
