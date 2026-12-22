import type { Metadata } from "next";
import CartView from "@/components/CartView";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Panier | Natuurhout",
  description: "Vos produits choisis chez Natuurhout\u00a0: commandez-les ou demandez-les en une seule fois.",
  alternates: { canonical: `${siteUrl}/fr/panier/` },
  robots: { index: false, follow: true },
};

export default function FrenchCart() {
  return (
    <div className="mx-auto w-full max-w-[80rem] px-4 py-12 sm:px-6 lg:px-10">
      <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
        <span aria-hidden className="h-px w-8 bg-accent" />
        Commander
      </p>
      <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">Votre panier</h1>
      <div className="mt-8">
        <CartView />
      </div>
    </div>
  );
}
