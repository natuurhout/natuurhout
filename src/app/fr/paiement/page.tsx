import type { Metadata } from "next";
import Checkout from "@/components/checkout/Checkout";

export const metadata: Metadata = {
  title: "Paiement | Natuurhout",
  description: "Finalisez votre commande chez Natuurhout et payez en ligne ou par virement.",
  robots: { index: false, follow: false },
};

export default function FrenchCheckout() {
  return (
    <div className="mx-auto w-full max-w-[72rem] px-4 py-10 sm:px-6 lg:px-10">
      <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
        <span aria-hidden className="h-px w-8 bg-accent" />
        Commander
      </p>
      <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">Finaliser la commande</h1>
      <div className="mt-8">
        <Checkout />
      </div>
    </div>
  );
}
