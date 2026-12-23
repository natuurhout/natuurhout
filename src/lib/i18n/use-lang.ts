import { usePathname } from "next/navigation";
import type { Lang } from "@/lib/i18n";

/** The language of the page, for client components. */
export const useLang = (): Lang => (/^\/fr(\/|$)/.test(usePathname()) ? "fr" : "nl");
