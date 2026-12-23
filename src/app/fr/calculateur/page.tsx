import type { Metadata } from "next";
import FenceCalculator from "@/components/FenceCalculator";
import { calculatorData } from "@/lib/calculator";
import { siteUrl } from "@/lib/site";

const TITLE = "Calculateur de clôture | Natuurhout";
const DESCRIPTION =
  "Calculez un prix indicatif pour votre clôture en bois\u00a0: ganivelles, piquets, portillons, panneaux tressés, Post & Rail et bacs à plantes. Commandez ou demandez votre devis.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${siteUrl}/fr/calculateur/` },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${siteUrl}/fr/calculateur/`, locale: "fr_BE", type: "website" },
};

export default function FrenchCalculator() {
  return (
    <div className="mx-auto w-full max-w-[80rem] px-4 py-12 sm:px-6 lg:px-10">
      <div className="max-w-3xl">
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          <span aria-hidden className="h-px w-8 bg-accent" />
          Calculateur
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">Calculez le prix indicatif de votre clôture</h1>
        <p className="mt-5 leading-relaxed text-ink/70">
          Composez votre clôture avec des ganivelles, des piquets et un portillon, ou choisissez des panneaux tressés, Post &amp; Rail, des bacs à plantes, du
          mélèze, des piquets à la pièce, des ferrures ou du matériel de pose. Vous voyez aussitôt un prix indicatif, et à la dernière étape le prix de la
          livraison&nbsp;: commandez directement ou demandez un devis.
        </p>
      </div>
      <div className="mt-10">
        <FenceCalculator data={calculatorData()} />
      </div>
    </div>
  );
}
