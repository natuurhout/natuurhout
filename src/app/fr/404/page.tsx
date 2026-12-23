import type { Metadata } from "next";
import NotFoundPage from "@/components/NotFoundPage";

/* The French 404: scripts/flatten-rsc.mjs copies it to out/fr/404.html, which Cloudflare serves for a dead address below /fr/. */
export const metadata: Metadata = {
  title: "Page introuvable | Natuurhout",
  robots: { index: false, follow: true },
};

export default function FrenchNotFound() {
  return <NotFoundPage lang="fr" />;
}
