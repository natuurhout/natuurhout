# Natuurhout migration rules

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This project uses Next.js 16. Read the relevant version-matched documentation in
`node_modules/next/dist/docs/` before changing framework APIs, routing, caching,
metadata, images, or configuration. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

## Source of truth

- `migration/url-inventory.csv` is the frozen 128-URL WordPress SEO baseline.
- `migration/html-snapshot/` is the frozen verbatim content source. Never edit
  snapshot HTML by hand.
- `src/data/legacy-pages.json` is generated. Update it only through
  `npm run migration:extract`.
- Product/catalogue data is in `src/data/products.json` and
  `src/data/collections.json`; catalogue routes live below `/shop/`. This site
  replaces `natuurhout.shop` (Oct 2026): never link to it; orders are sent from
  the price lists as order requests (`OrderRequestForm`).
  Several webshop products can be shown as one product with a choice
  (`src/lib/merged-products.ts`, e.g. the grondboren under `/shop/grondboor/`;
  variant ids stay the same, old URLs redirect in `next.config.ts`).
  Tools to rent (grondboor, rubberen slaghamer: €60 = €10 huur + €50 borg)
  are an extra choice with a negative id (`src/lib/rentals.ts`).
  Orderable without a /shop/ page (`src/lib/order-only-products.ts`, in the Worker's
  catalogue only): kastanje premium maatwerkpoort (±2 weken), eiken palen met
  postsaver and fitted postsavers (`src/lib/fitted-postsavers.ts`, ±3 dagen).
  The calculator's "Meteen bestellen" puts its list in the winkelmandje (`orderLines`
  in `src/components/calculator/model.ts`); out-of-stock lines other than those and
  geschroefde poorten (±3 werkdagen) go as an offerteaanvraag. A cart line's `note`
  (a gate's size and hinges) is added to the order line's label.
  Staffelprijzen (`src/lib/volume-pricing.ts`, tested by `npm test`): lariks schaaldelen
  € 4,55/m from 100 m in total (lengths mixed); applied in the winkelmandje, price list,
  calculator, /afrekenen/ and the Worker (checkout + order requests).
  Time-limited deals (`src/lib/deals.ts`, tested by `npm test`): a percentage off some products for a fixed
  period (`DEALS`; the Black Friday hazelaar deal of 27-29 Nov 2026 is the tested example), applied after the staffel in the winkelmandje, /afrekenen/
  and the Worker; banner, promo section and product line (`src/components/Deal.tsx`) render only in the browser
  while it runs, so a deal starts and ends on time without a build. Never on delivery.
  Website title, description and own photos (with a photo per choice in the
  price list) can replace a webshop product's in `src/lib/product-copy.ts`
  (e.g. hang- en sluitwerk; photos in `public/fotos/web/hang-sluitwerk/`).
  No emoji on the website: `stripEmoji` in `src/lib/renames.mjs` removes them from the
  snapshot and the shop copy (the audit applies it too); the check mark ✓ stays. Approved new title/description/h1 of a
  rebuilt `/project/…` page come from `migration/handbuilt-routes.json`
  (`approvedSeo()` in `src/lib/legacy.ts`).
- Opening hours and holiday closures: `src/lib/opening-hours.ts` (`HOURS`, exceptions per date in
  `SPECIAL_DAYS`, the notice in `HOLIDAY_NOTICE` with its own period). The header status follows the
  exceptions; the strip above the header and the block on /contact/ (`src/components/Holiday.tsx`) render
  only in the browser during the period, so they appear and disappear without a build.
- Legal pages (algemene voorwaarden, gebruiksvoorwaarden, privacyverklaring, cookiebeleid,
  verzoek toegang tot data) are hand-built since Nov 2026 (`src/components/LegalPage.tsx`,
  `src/app/<slug>/page.tsx`): keep them in step with the site (processors, cookies in
  `src/lib/tracking.ts` / `src/lib/cart.ts`, payment and delivery) and update `LEGAL_UPDATED`.
  The old WooCommerce account URLs redirect (`next.config.ts`).
- French site (started Dec 2026, step 1 = the shell): pages below `src/app/fr/`, Dutch pages in `src/app/(nl)/` (same URLs);
  each has its own root layout around `src/components/SiteShell.tsx`, the Dutch 404 is `src/app/global-not-found.tsx`.
  Texts: `src/lib/i18n/` (the Dutch text is the key, `fr.ts` the translation; a new Dutch text in a shared component
  needs a French one). Translate only what is shown: volume pricing, deals and stock read the Dutch titles and labels.
  A new French page goes in `FR_ROUTES` (`routes.ts`); links to pages that are not in it go to the Dutch page.
  Step 2 (shop) is done: `/fr/`, `/fr/produits/` ("Nos produits", one page; the Dutch group pages map to its anchors), `/fr/produit/<slug>/`,
  `/fr/contact/`, `/fr/a-propos/`, `/fr/conseils/` (the tips, `src/lib/artikels/fr.ts`). A new product needs a French name + slug (`src/lib/i18n/products.ts`), a text
  (`product-texts.ts`) and its option names in `fr.ts` (`npm test` says what is missing; until then it shows in Dutch).
  What both homepages share is in `src/lib/home.ts`.
  Step 3 (ordering) and the mails and PDFs of step 4 are done: `/fr/calculateur/`, `/fr/devis/`, `/fr/panier/`, `/fr/paiement/`, `/fr/paiement/merci/`.
  The ordering components serve both languages: `useT()` (`src/lib/i18n/use-t.tsx`), texts in `fr-order.ts`; lines and delivery answers put
  together in Dutch are translated on screen by `order-texts.ts` (the API answers and everything stored stay Dutch).
  Forms send `lang` (and `textFr`: free forms as the customer saw them). It is kept in `orders.lang`, the request's `data` and the invoice's `data`.
  A French customer gets every mail and PDF in French with the same in Dutch below / on the next page, one number (`fr-mail.ts`; `bothLanguages` in
  `worker/shop/mail.ts`, `versions` in `pdf.ts`, `confirmationMail` in `quote-email.ts`): a new customer text there needs a French one.
  Our own inbox mails and the backend stay Dutch with a "[FR]" / "Frans" label. Tested by `worker/shop/french-orders.test.ts`.
  The five legal pages and the FAQ are translated (`/fr/conditions-generales/`, `/fr/conditions-utilisation/`, `/fr/confidentialite/`, `/fr/cookies/`,
  `/fr/mes-donnees/`, `/fr/faq/`): change the Dutch and the French page together. French 404: `src/app/fr/404/`, copied to `out/fr/404.html` after the build.
  Still Dutch: the Deal texts (not shown on the French site).
  Live since 22 Dec 2026 (`FR_LIVE` in `routes.ts`; `false` hides it again): NL / FR in the header (`LanguageSwitch.tsx`), hreflang only in
  the sitemap (`src/app/sitemap.ts`; a French page with `noindex` goes in its `FR_NOINDEX`). Contact in French: preferably by email.
- Legacy media is mirrored at its original path below
  `public/wp-content/uploads/`. Never reintroduce WordPress hotlinks.

## Required checks

Before pushing, run all four:

1. `npm run typecheck`
2. `npm run migration:audit`
3. `npm run build`
4. `npm run migration:audit:built`

LIVE on Cloudflare Workers since 2026-11-17: the natuurhout.be nameservers at
Combell point to Cloudflare (bill/iris.ns.cloudflare.com); WordPress is retired.

## Hosting: Cloudflare Workers

The site runs on Cloudflare Workers (account info@fx-media.no), Worker name
`natuurhout`, staging URL https://natuurhout.tiny-fire-1523.workers.dev.
Vercel is no longer used (notes in `migration/` that mention Vercel are
historical).

- **How it is served:** `next.config.ts` has `output: "export"`; `npm run build`
  writes the static site to `out/`, which Cloudflare serves as static assets.
  `worker/index.ts` runs first for every request and does what Next did on
  Vercel: the `trailingSlash` 308s, the `redirects()` from `next.config.ts`
  (it imports that file, so edit redirects there only), and `POST /api/offerte/`
  (`worker/offerte.ts`, quote requests → Cloudflare Email Sending). Config: `wrangler.jsonc`.
- **No server code in `src/app`:** route handlers, server actions, `cookies()`,
  `headers()` or on-demand pages do not work in a static export. New API
  endpoints go in the Worker. Dynamic routes need `generateStaticParams`.
- **Deploy:** every push to `main` deploys through GitHub Actions
  (`.github/workflows/deploy.yml`: typecheck → `npm run deploy`, secrets
  `CLAUDE_CLOUDFLARE` (API token) + `CLOUDFLARE_ACCOUNT_ID` on the repo). So: commit,
  push, wait for the green check on the commit, then check the change on
  https://www.natuurhout.be. A red cross means the build or typecheck failed
  and nothing was deployed — open the Actions tab for the error. Manual
  deploy still works from a machine with `npx wrangler login`:
  `npm run deploy`. Workers Builds (Cloudflare's Git integration) is not used.
- **Domains:** `wrangler.jsonc` routes `www.natuurhout.be` + `natuurhout.be`
  as custom domains (zone natuurhout.be on the FX Media Cloudflare account,
  created 2026-11-09). The Worker 301s the apex to www. Mail stays at
  Microsoft 365 (MX/SPF/DMARC copied into the zone). `workers_dev` is
  `false` since 2026-11-17, so there is no duplicate copy on workers.dev.
- **Quote mail (2026-11-09):** Cloudflare Email Sending via the `EMAIL`
  binding (`send_email` in `wrangler.jsonc`, sender `offerte@natuurhout.be`),
  no API key, Resend removed. Email Sending is enabled for natuurhout.be
  (2026-11-17; DKIM `cf-bounce._domainkey`, return path `cf-bounce`). If the
  binding ever rejects the sender, the route answers 503 `not-configured` and
  the page opens the customer's mail program. Optional
  vars: `QUOTE_TO`, `QUOTE_FROM`.
- **Build-time env:** `SITE_INDEXING_ENABLED` is read during the build (static
  export). `.env.production` (committed) sets it to `true`, so `npm run build`
  / `npm run deploy` produce the indexable production site; `next dev` stays
  noindex.
- **Tracking (2026-11-09):** opt-in consent banner (`src/components/CookieConsent.tsx`)
  gates everything in `src/lib/tracking.ts`: GTM `GTM-PNLTC3D` + GA4
  `G-CN9LQB6Q07` (statistics) and Meta Pixel `705295257764810` (marketing),
  Consent Mode v2. Nothing loads before consent. Forms call `trackLead()` on a
  successful send (`generate_lead` on dataLayer/GA4, `Lead` on the pixel).
  No Meta Conversions API (house rule). Footer has a "Cookie-instellingen"
  button that reopens the banner.
- **Images on hand-built pages** use web-sized JPEG copies in `public/fotos/web/`
  (max 1400px). The WordPress originals under `public/wp-content/uploads/` stay
  for the legacy snapshot pages and for Google Images (all image-sitemap URLs of
  the old site resolve). `next/image` uses a custom loader (`src/lib/image-loader.ts`): own photos
  become `/_img/w<width><path>.webp`, written after the build by `scripts/build-images.mjs`
  (cache `.cache/images`, kept in CI); a missing copy falls back to the original in the Worker.
  Use `preload` (not the deprecated `priority`) for an above-the-fold image. Security headers are set in `worker/index.ts`.
- `npm run typecheck` also checks the Worker (`worker/tsconfig.json`). After
  changing `wrangler.jsonc`, run `npm run cf:types`.

## Backend: CRM at beheer.natuurhout.be (2026-11-17)

- **What:** the Worker serves a small CRM on `beheer.natuurhout.be` (`worker/admin/`):
  sidebar with Overzicht, Aanvragen (+ Offertes/Bestellingen views; every form sent to
  `/api/offerte/` is saved, plus manual ones), Taken (follow-up tasks with due dates),
  Klanten (+ CSV export), Producten (read-only price list from `src/lib/catalog.ts`),
  Activiteit and Instellingen. Server-rendered HTML with plain forms, Dutch UI; look and feel
  follow Shopify's admin (Polaris: grey sidebar with Ctrl K search, badges, index tables; CSS in
  `worker/admin/html.ts`). `/app.js` only enhances (row clicks, bulk select, board drag, menus).
  `worker/index.ts` dispatches on the hostname, so the public site never reaches it.
- **Data:** Cloudflare D1, binding `DB`, database `natuurhout-crm` (id `4fa6e039-…`, created
  2026-11-17, pinned in `wrangler.jsonc`). The Worker applies the schema
  itself (`worker/crm/schema.ts`): to change it, append a migration, never edit a shipped one.
  Saving a submission is best effort: it never blocks or replaces the quote e-mail.
- **Login:** Cloudflare Access app "Natuurhout beheer (CRM)" on `beheer.natuurhout.be`
  (FX Media Zero Trust org, team domain `fx-media.cloudflareaccess.com`, created 2026-11-17),
  allow policy for info@natuurhout.be and info@fx-media.no (one-time code by e-mail).
  Add a person in both the Access policy and `ADMIN_EMAILS`. The Worker
  verifies the Access JWT as well (`worker/admin/auth.ts`, vars `ACCESS_TEAM_DOMAIN`,
  `ACCESS_AUD`, optional `ADMIN_EMAILS` in `wrangler.jsonc`); with those empty the admin
  refuses everyone. POSTs must be same-origin.
- **Locally:** put `ADMIN_DEV_EMAIL=you@example.com` in `.dev.vars` (gitignored), then
  `npm run build && npm run dev:beheer` and open http://localhost:8787/__beheer/.
  The dev login only works on localhost, never on a deployed Worker.
- **Webshop backend (2026-11-18, `worker/shop/` + `worker/admin/shop-*.ts`):** Bestellingen,
  Facturen, Producten, Voorraad, Rapporten. A website order (`/api/offerte/`, kind
  `bestelling`, lines carry the variant `id`) becomes an order, priced again with the live
  catalogue (never trust the page's price). Flow: nieuw → Bevestigen (PDF payment request
  mailed: iBanFirst IBAN from Instellingen, Belgian structured reference +++…+++, EPC QR) →
  Betaling ontvangen (invoice, gapless number per year `YYYY-NNNN`, PDF mailed) → klaar →
  geleverd; annuleren gives counted stock back and makes a credit note when invoiced.
  Payments are bank transfers, marked paid by hand (no iBanFirst API link yet).
  Invoices are never edited or deleted: correct with a credit note. PDFs are drawn by
  `worker/shop/pdf.ts` (no browser). Prices incl. 21% btw.
- **Checkout v2 (2026-11-18, `/afrekenen/`, linked from the winkelmandje since 2026-11-20):** the customer pays at
  checkout, online via MultiSafepay (hosted payment page, all methods enabled on the account) or by
  bank transfer (payment request with QR mailed at once). Server side `worker/shop/checkout.ts`
  (+ `msp.ts`, `delivery.ts`, `paid.ts`): prices from D1, orders start `bevestigd`. Delivery is
  priced on road km from the Zele yard per Belgian postcode (`worker/shop/data/be-postcodes.json`,
  built by `scripts/build-delivery-distances.mjs` from GeoNames + OSRM; rerun only if the yard
  moves): distance bands, max km, free-above, rounding and rules (surcharges, discounts, free,
  pickup only) are set in the backend tab **Checkout** (`worker/admin/shop-checkout.ts`, with a
  tester). No bands = pickup only. The card "Prijs per afstand" also holds the minimum order value
  per distance (own km rows; products incl. btw, without delivery), the region corrections per
  postcode range (added to the band price, may be negative) and "Leveringsprijs nooit onder".
  Calculation order: max distance → minimum → band + region → rules → free above (wins) → floor →
  rounding. The pure calculation is `worker/shop/delivery-price.ts`, tested by `npm test`
  (`delivery-price.test.ts`, Node's test runner, also run by the deploy workflow). Migration 6 wrote
  the November 2026 values once (`worker/shop/delivery-defaults.ts`); the backend owns them since.
  Below the minimum (or past the maximum distance) "Leveren" is greyed out as soon as the postcode
  is known, and the winkelmandje's order form and /afrekenen/ show "Nog €X bijbestellen…" with a
  progress bar (`src/components/DeliveryCheck.tsx`, via `/api/afrekenen/prijs/`). Pickup in Zele has
  no minimum and is always possible.
  A payment only counts when MultiSafepay's API says `completed` (webhook
  `/api/multisafepay/webhook/` is HMAC-checked, then the API is asked); then betaald + invoice
  mailed. Unpaid online orders are cancelled after 3 days by the 5-minute cron (stock back).
  Inbox mails (Xander, Dec 2026, one per order): an online order mails the inbox only once paid ("Betaald",
  invoice PDF attached, no separate invoice copy) or, if still unpaid after an hour, once "Niet betaald"
  (`sweepUnpaid`, column `unpaid_mailed_at`); a bank-transfer order mails at once ("wacht op overschrijving").
  How it was paid (`orders.paid_via`: the MultiSafepay method such as "Bancontact", or chosen when a payment is
  marked by hand) is on the invoice PDF ("Betaald via … op …") and in the invoice mail (`paidVia` in `worker/shop/orders.ts`).
  Secrets `MSP_API_KEY_TEST` / `MSP_API_KEY_LIVE` (Worker secrets, never in the repo); test or
  live is chosen in the Checkout tab. Checkout refuses orders until the company/bank settings are
  complete. `GET /api/afrekenen/beschikbaar/` says so (`ready`, `online`, `testOnline`): the winkelmandje
  (`CartView.tsx`) shows "Afrekenen" only when ready (else the order request form, which also stays
  one click away and is the only way for maatwerk); online payment shows only in **live** mode (test
  mode: only on `/afrekenen/?test`, the server refuses it otherwise). A gsm number is required for
  delivery only.
- **Catalogue edits:** Producten/Voorraad store overrides in D1 on top of the site's catalogue
  (`src/lib/catalog-overrides.ts`, applied last in `src/lib/catalog.ts`; `baseProducts` is
  without them). Checkout uses D1 at once; the site gets them via `/api/catalogus/` →
  `scripts/sync-catalog.mjs` → `src/data/catalog-overrides.json`, run by the deploy workflow.
  The Worker starts that workflow itself (`worker/shop/publish.ts`, GitHub workflow_dispatch with
  the Worker secret `GITHUB_DEPLOY_TOKEN`: fine-grained token of the `natuurhout` account, this
  repo only, "Actions: read and write") whenever the backend differs from the catalogue bundled
  in the deployed Worker, so the site follows in ~2 minutes; a 5-minute Worker cron retries
  failed runs and Producten/Voorraad show whether the site is up to date. The workflow's own
  15-minute schedule is only a backup (GitHub delays it). So that file is
  written by a bot: **pull before you push**, and don't edit it by hand.
  Sale products and products in no collection ("Overige producten") are single pieces: the 5-minute
  cron gives each variant that was never counted a stock of 1 (`singlePieceStock` in
  `worker/shop/catalog.ts`, move "telling gestart" by "standaard: 1 stuk"); a count, sale or
  "op bestelling" set in the backend always wins. Each is one specific piece with its own photos, so once
  sold out it leaves the website (`isSinglePiece` / `SOLD_OUT_PIECES` in `src/lib/catalog.ts`): no page,
  not listed, its URL 302s to /shop/ (`worker/index.ts`) and checkout refuses it. Kastanje palen met postsaver (`kastanje-palen-copy`)
  have no stock of their own: each follows the matching kastanje paal (`STOCK_LINKS` / `stockSource`
  in `worker/shop/catalog.ts`), and an order takes the paal off the palen's stock. Code-level price
  rules (`price-updates.ts`, `promotions.ts`) still work; a backend edit wins over them.
- **Bezoekers (2026-11-25, `worker/visits.ts`, `worker/admin/visitors.ts`):** anonymous visitor counts,
  no cookies, no IP addresses (privacyverklaring says so). `src/components/VisitCounter.tsx` beacons
  `POST /api/bezoek/` per page plus a ping every minute while visible; a visitor is a SHA-256 of IP + user
  agent with a daily random salt (`visit_salt`, deleted after the day). Bots and admins (cookie `nh_beheer`
  on `.natuurhout.be`, set by the backend) are skipped. "Nu op de site" = `visits_live` in the last 5 minutes
  (sidebar badge, Overzicht). The 5-minute cron keeps day totals in `visit_days` and deletes rows after 90 days.
- **Landen blokkeren (2026-11-25, `worker/geo-block.ts`):** the public site answers 403 for the continents
  and countries set in the backend (Instellingen → Landen blokkeren; D1 `settings` key `geoBlock`; default
  Africa, Asia, South America and Tor). Never blocked: EEA + UK, CH, UA, search engine bots, the MultiSafepay
  webhook, `/api/catalogus/` and the backend host. Tested by `worker/shop/geo-block.test.ts`.
- **Deploy token:** the GitHub secret `CLAUDE_CLOUDFLARE` has no D1 permission. That is
  fine as long as `database_id` stays pinned in `wrangler.jsonc`; without it the deploy fails.
