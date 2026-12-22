/**
 * Dutch path → French path. Only pages that exist in French (src/app/fr/):
 * every link to a page that is not listed goes to the Dutch page.
 */
export const FR_ROUTES: Record<string, string> = {
  "/": "/fr/",
};

/** False until Natuurhout approves the French site: /fr/ is then noindex and nothing links to it. */
export const FR_LIVE = false;
