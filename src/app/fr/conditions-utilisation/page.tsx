import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { CompanyBlock } from "@/components/LegalPage";
import { siteUrl } from "@/lib/site";

/* The gebruiksvoorwaarden in French (src/app/(nl)/gebruiksvoorwaarden/), part by part: change both together. */
export const metadata: Metadata = {
  title: "Conditions d’utilisation | Natuurhout",
  description: "Les conditions d’utilisation du site web natuurhout.be de BEHO comm.v.\u00a0: informations, propriété intellectuelle, vie privée et droit applicable.",
  alternates: { canonical: `${siteUrl}/fr/conditions-utilisation/` },
};

export default function FrenchTermsOfUse() {
  return (
    <LegalPage lang="fr" path="/gebruiksvoorwaarden/" heading="Conditions d’utilisation">
      <h2>Application</h2>
      <p>Les présentes conditions d’utilisation s’appliquent à l’utilisation du site web www.natuurhout.be. Le site web appartient à&nbsp;:</p>
      <CompanyBlock lang="fr" />
      <p>
        En utilisant le site web, vous acceptez ces conditions. Pour les commandes, nos{" "}
        <Link href="/fr/conditions-generales/">conditions générales</Link> s’appliquent.
      </p>

      <h2>Informations sur le site web</h2>
      <p>
        Nous rédigeons et mettons à jour les informations de ce site web avec soin. Une erreur reste toutefois possible. Aucun droit ne peut être tiré
        de ces informations. Les erreurs manifestes dans les prix ou les informations sur les produits (par exemple une faute de frappe) ne nous
        engagent pas&nbsp;; nous vous en informons alors dès que possible. Natuurhout n’est pas responsable des dommages dus à l’utilisation du site
        web, à des informations incomplètes ou inexactes, ou à l’indisponibilité (temporaire) du site web, sauf en cas d’acte intentionnel ou de faute
        grave.
      </p>
      <p>
        Le site web contient des liens vers des sites web de tiers. Nous les choisissons avec soin, mais nous ne sommes pas responsables de leur
        contenu ni de leur disponibilité.
      </p>
      <p>
        Nous faisons de notre mieux pour répondre rapidement à chaque e-mail et à chaque formulaire, mais nous ne pouvons pas garantir qu’un message
        électronique arrive toujours à temps. Vous n’avez pas reçu de réponse dans les deux jours ouvrables&nbsp;? Appelez-nous au 052 55 88 58.
      </p>

      <h2>Propriété intellectuelle</h2>
      <p>
        Tous les textes, photos, images et logos, ainsi que la présentation et la structure de ce site web, appartiennent à BEHO comm.v. (Natuurhout)
        ou à ses concédants de licence. Vous pouvez les consulter et les conserver pour votre usage personnel. Toute copie, diffusion ou utilisation
        commerciale nécessite notre autorisation écrite préalable.
      </p>

      <h2>Vie privée et cookies</h2>
      <p>
        Nous traitons vos données personnelles avec soin, conformément au Règlement général sur la protection des données (RGPD). Vous en saurez plus
        dans notre <Link href="/fr/confidentialite/">déclaration de confidentialité</Link> et notre{" "}
        <Link href="/fr/cookies/">politique de cookies</Link>.
      </p>

      <h2>Modifications</h2>
      <p>
        Nous pouvons modifier ces conditions d’utilisation à tout moment. La nouvelle version s’applique dès sa publication sur le site web.
      </p>

      <h2>Droit applicable</h2>
      <p>
        Le droit belge s’applique à ce site web et à ces conditions. Les litiges sont portés devant le tribunal compétent du lieu où BEHO comm.v. est
        établie, sauf si la loi désigne un autre tribunal (par exemple pour les consommateurs).
      </p>
    </LegalPage>
  );
}
