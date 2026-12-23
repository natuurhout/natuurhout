import type { Metadata } from "next";
import NotFoundPage from "@/components/NotFoundPage";
import SiteShell from "@/components/SiteShell";

/*
 * SEO batch 2 (Nov 2026): a Dutch 404 instead of Next's English default, with
 * the product groups, the calculator and contact, so a visitor on a dead link
 * still finds the products. Next serves it with status 404 and noindex. Global,
 * because the Dutch and French pages each have their own root layout.
 */
export const metadata: Metadata = {
  title: "Pagina niet gevonden | Natuurhout",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <SiteShell lang="nl">
      <NotFoundPage lang="nl" />
    </SiteShell>
  );
}
