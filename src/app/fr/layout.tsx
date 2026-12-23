import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import { FR_LIVE } from "@/lib/i18n/routes";
import { DEFAULT_OG_IMAGE, siteIndexingEnabled } from "@/lib/site";

const index = FR_LIVE && siteIndexingEnabled;

export const metadata: Metadata = {
  metadataBase: new URL("https://www.natuurhout.be"),
  openGraph: { locale: "fr_BE", type: "website", images: [DEFAULT_OG_IMAGE] },
  robots: { index, follow: index, googleBot: index ? { index, follow: index, "max-image-preview": "large" } : { index, follow: index } },
};

export default function FrenchLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <SiteShell lang="fr">{children}</SiteShell>;
}
