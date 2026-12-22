import type { Metadata } from "next";
import CheckoutResult from "@/components/checkout/CheckoutResult";

// The French /afrekenen/bedankt/: the Worker sends a customer who ordered in French back here.
export const metadata: Metadata = {
  title: "Votre commande | Natuurhout",
  robots: { index: false, follow: false },
};

export default function FrenchThanks() {
  return (
    <div className="mx-auto w-full max-w-[72rem] px-4 py-10 sm:px-6 sm:py-14 lg:px-10">
      <CheckoutResult />
    </div>
  );
}
