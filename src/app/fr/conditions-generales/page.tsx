import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { CompanyBlock } from "@/components/LegalPage";
import { siteUrl } from "@/lib/site";
import { PART_B } from "./part-b";

/*
 * The algemene voorwaarden in French (src/app/(nl)/algemene-voorwaarden-van-beho-comm-v/),
 * article by article: change both together.
 */
const TITLE = "Conditions générales | Natuurhout";
const DESCRIPTION = "Les conditions générales de Natuurhout (BEHO comm.v.)\u00a0: commander, payer, retrait et livraison, droit de rétractation, garantie et réclamations.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${siteUrl}/fr/conditions-generales/` },
};

const partB = PART_B.map(([title, text], i) => `<h3>${i + 1}. ${title}</h3>\n<p>${text.replace(/([^>])\n/g, "$1<br>\n")}</p>`).join("\n");

export default function FrenchTerms() {
  return (
    <LegalPage
      lang="fr"
      path="/algemene-voorwaarden-van-beho-comm-v/"
      heading="Conditions générales de BEHO comm.v."
      intro={
        <p>
          Ces conditions s’appliquent à chaque devis, commande et livraison de Natuurhout. La partie A règle les commandes via le site web et les
          droits des consommateurs&nbsp;; la partie B contient les dispositions générales.
        </p>
      }
    >
      <h2>Qui sommes-nous&nbsp;?</h2>
      <CompanyBlock lang="fr" />

      <h2>Partie A. Commander via le site web et consommateurs</h2>
      <p>
        La partie A s’applique à chaque commande via natuurhout.be (le panier et le paiement) et à chaque contrat avec un consommateur. Un
        consommateur est une personne qui achète pour son usage privé, et non pour sa profession ou son entreprise. Pour les consommateurs, la partie
        A et les règles impératives du droit de la consommation priment toujours sur la partie B&nbsp;: une disposition de la partie B qui limiterait
        leurs droits légaux ne s’applique pas à eux.
      </p>

      <h3>A1. Prix</h3>
      <p>
        Tous les prix du site web sont en euros, TVA de 21% comprise. Les frais de livraison sont indiqués séparément et dépendent de la distance
        jusqu’à notre dépôt à Zele&nbsp;; vous les voyez au moment de la commande, avant de payer. Le retrait à Zele est gratuit. Les erreurs
        manifestes dans un prix (par exemple une faute de frappe) ne nous engagent pas&nbsp;; nous vous en informons alors aussitôt et vous pouvez
        annuler la commande sans frais.
      </p>

      <h3>A2. Commande et confirmation</h3>
      <p>
        Pour commander, vous complétez vos données, choisissez le retrait ou la livraison ainsi qu’un mode de paiement, puis cliquez sur
        «&nbsp;Payer&nbsp;» ou «&nbsp;Passer la commande&nbsp;». Le contrat est formé à ce moment-là&nbsp;; vous recevez aussitôt une confirmation
        par e-mail. Si vous envoyez votre commande comme demande (sans payer), le contrat n’est formé que lorsque nous la confirmons par e-mail.
      </p>
      <p>
        Les produits «&nbsp;sur commande&nbsp;» ne sont pas en stock&nbsp;; nous vous communiquons le délai de livraison. Si nous ne pouvons
        finalement pas livrer un produit, nous vous en informons dès que possible et vous remboursons ce que vous avez payé pour ce produit dans les
        14 jours.
      </p>

      <h3>A3. Paiement</h3>
      <ul>
        <li>
          <strong>En ligne</strong> via la page de paiement sécurisée de MultiSafepay (Bancontact, Visa, Mastercard, KBC/CBC, Belfius ou iDEAL). Une
          commande en ligne qui n’est pas payée après trois jours est annulée.
        </li>
        <li>
          <strong>Virement&nbsp;:</strong> vous recevez aussitôt notre numéro de compte, une communication structurée et un code QR. Payez avant
          l’échéance indiquée sur la confirmation de commande (8 jours en règle générale). Nous préparons la commande dès réception du paiement.
        </li>
      </ul>
      <p>
        Vous recevez la facture par e-mail dès réception du paiement. Les produits restent notre propriété jusqu’à leur paiement complet.
      </p>

      <h3>A4. Retrait et livraison</h3>
      <p>
        <strong>Le retrait</strong> se fait à notre dépôt, A. Van Der Moerenstraat 39 à Zele. Nous vous informons quand votre commande est prête et
        vous aidons à charger.
      </p>
      <p>
        <strong>La livraison</strong> se fait avec notre propre véhicule, en Belgique. Le prix dépend de la distance&nbsp;; pour les distances plus
        longues, un montant minimum par commande s’applique, que vous voyez dès que votre code postal est connu. Pour une livraison, nous demandons
        votre numéro de GSM. Nous vous informons par e-mail du moment de la livraison et vous appelons si nécessaire. Veillez à ce que le lieu de
        livraison soit facilement accessible pour notre véhicule.
      </p>
      <p>
        Ce qui est en stock est généralement livré dans la semaine&nbsp;; les autres produits selon le délai que nous vous communiquons. Un
        consommateur ne supporte le risque de perte ou de dommage qu’à partir du moment où lui-même (ou une personne qu’il désigne) prend possession
        des produits.
      </p>

      <h3>A5. Droit de rétractation (14 jours de réflexion)</h3>
      <p>
        En tant que consommateur, vous pouvez vous rétracter d’une commande passée via le site web dans les 14 jours, sans donner de motif. Ce délai
        commence le lendemain du jour où vous (ou une personne que vous désignez) recevez ou retirez les produits&nbsp;; pour une commande en
        plusieurs livraisons, le lendemain du jour où vous recevez la dernière.
      </p>
      <p>
        <strong>Comment&nbsp;:</strong> faites-le-nous savoir sans ambiguïté dans ce délai, par exemple par e-mail à info@natuurhout.be. Vous pouvez
        utiliser le modèle de formulaire ci-dessous, mais ce n’est pas obligatoire.
      </p>
      <p>
        <strong>Retour&nbsp;:</strong> rapportez ou renvoyez les produits dans les 14 jours suivant votre notification, sans dommage et autant que
        possible dans leur état d’origine. Les frais directs de renvoi sont à votre charge. Nos produits sont grands et lourds et ne peuvent pas être
        renvoyés par la poste&nbsp;: vous les rapportez à notre dépôt à Zele, ou nous venons les chercher au même prix qu’une livraison à votre code
        postal.
      </p>
      <p>
        <strong>Remboursement&nbsp;:</strong> nous vous remboursons tout ce que vous avez payé, y compris les frais de livraison standard, dans les
        14 jours suivant votre notification, par le même moyen de paiement. Nous pouvons attendre d’avoir récupéré les produits. Vous êtes
        responsable de la dépréciation due à des manipulations autres que celles nécessaires pour examiner les produits (comme vous le feriez dans un
        magasin)&nbsp;; du bois posé ou scié ne peut plus être retourné.
      </p>
      <p>
        <strong>Exception&nbsp;:</strong> le droit de rétractation ne s’applique pas aux produits que nous fabriquons ou adaptons selon vos
        spécifications, comme les portillons sur mesure et les produits réalisés sur mesure.
      </p>
      <p>
        <strong>Modèle de formulaire de rétractation</strong> (à compléter et à renvoyer uniquement si vous souhaitez vous rétracter du contrat)&nbsp;:
      </p>
      <div className="mt-3 rounded-xl border border-line bg-white p-4 text-[15px] leading-7">
        <p className="!mt-0">À l’attention de BEHO comm.v. (Natuurhout), A. Van Der Moerenstraat 39, 9240 Zele, info@natuurhout.be&nbsp;:</p>
        <p>
          Je vous notifie par la présente ma rétractation du contrat portant sur la vente des biens suivants&nbsp;: …
          <br />
          Commandé le / reçu le&nbsp;: …
          <br />
          Numéro de commande&nbsp;: …
          <br />
          Nom&nbsp;: …
          <br />
          Adresse&nbsp;: …
          <br />
          Signature (uniquement en cas de notification du présent formulaire sur papier)&nbsp;: …
          <br />
          Date&nbsp;: …
        </p>
      </div>

      <h3>A6. Location d’outils</h3>
      <p>
        Vous pouvez louer la tarière et la masse en caoutchouc pour €60&nbsp;: €10 de location et €50 de caution. Vous récupérez la caution si vous
        rapportez l’outil complet et en bon état, dans le délai convenu. En cas de dommage ou de perte, nous pouvons déduire de la caution les frais
        de réparation ou de remplacement.
      </p>

      <h3>A7. Garantie légale</h3>
      <p>
        En tant que consommateur, vous avez droit à la garantie légale de deux ans à partir de la livraison, pour les défauts qui existaient déjà lors
        de la livraison. Signalez un défaut dès que possible et au plus tard dans les deux mois suivant sa constatation, de préférence avec des
        photos, via info@natuurhout.be. Nous réparons ou remplaçons le produit ou, si ce n’est pas possible, nous remboursons (une partie du) prix.
      </p>
      <p>
        Nos produits sont en bois naturel non traité. Les différences de couleur et de forme, les petites fissures, les nœuds, le grisaillement et une
        légère courbure sont propres au bois et ne constituent pas un défaut. La garantie ne couvre pas les dommages dus à une mauvaise pose, à un
        usage inapproprié ou à l’usure normale.
      </p>

      <h3>A8. Réclamations</h3>
      <p>
        Vous avez une réclamation&nbsp;? Écrivez à info@natuurhout.be ou appelez le 052 55 88 58&nbsp;; nous cherchons une solution avec vous. Si
        nous n’en trouvons pas ensemble, vous pouvez, en tant que consommateur, vous adresser au{" "}
        <a href="https://mediationconsommateur.be" target="_blank" rel="noopener">Service de Médiation pour le Consommateur</a>, Boulevard du Roi
        Albert II 8 boîte 1, 1000 Bruxelles.
      </p>

      <h3>A9. Vie privée</h3>
      <p>
        Vous lirez comment nous traitons vos données dans notre <Link href="/fr/confidentialite/">déclaration de confidentialité</Link>.
      </p>

      <h2>Partie B. Dispositions générales</h2>
      <p>
        La partie B s’applique à tous les devis et contrats de BEHO comm.v. (ci-après «&nbsp;Beho&nbsp;»), et aux consommateurs uniquement dans la
        mesure où la partie A et le droit de la consommation n’en disposent pas autrement.
      </p>
      <div dangerouslySetInnerHTML={{ __html: partB }} />
    </LegalPage>
  );
}
