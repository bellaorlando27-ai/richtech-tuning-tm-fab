# Syvecs integration — local preview

Prepared December 8, 2026. Production has not been changed. No Git push or deployment was performed.

## Preview

Open http://localhost:8791/brands/syvecs/ for the brand catalog, or http://localhost:8791/#parts for the existing shop. All 18 products also appear under Engine management. The local server is running with `python -m http.server 8791 --bind 127.0.0.1 --directory dist` from this repository.

## Integration

- Read CODEX_INSTRUCTIONS.md first, then the complete handoff: README, canonical JSON, alternative CSV, six categories, all 18 research briefs, source index and review checklist. All supplied image files were decoded and verified. Only the 18 product crops and brand artwork were copied to public assets; originals and internal review documents remain outside public routes.
- Added 18 separate static detail routes at `/brands/syvecs/{slug}/`, preserving exact manufacturer SKUs, including `S7D-RS38Y!YDF` and `S7plus-M720`. All five standalone models remain distinct.
- Added six vehicle/model filters, SKU/application search, features, technical specifications, kit contents where known, customer-facing fitment caveats, source references and off-road notices. Vehicle images are labeled as fitment illustrations.
- Quote forms prepare messages for the existing Rich Tech/TM Fab phone and email contacts. Product ID/SKU, year, make/model, engine and region are included. No message is sent automatically; the user chooses a messaging app. No server storage or new service credentials are needed.
- Original 41 products, 28 turbo listings, turbo preview video, gallery, contact dialogs and language controls remain. The supplied Syvecs editorial copy is English; its dedicated pages are explicitly marked `lang="en"`. Existing Spanish controls and original bilingual catalog behavior remain. Spanish translation of the new long-form catalog was not supplied.
- Price, currency and availability remain null in the source catalog. No offers, ratings, stock or dealer-authorization claims were added. The existing shop adapter omits unknown commerce fields, consistent with its original schema.
- Product titles, descriptions, keywords, canonical URLs and Product JSON-LD are generated from the catalog. Draft pages use `noindex,nofollow`. This project has no sitemap; no draft routes were added to one.

## Files and migration

Source records: `scripts/data/syvecs-products.json` and `scripts/data/syvecs-categories.json`. Image dimensions are the only added source fields. Build: `scripts/build-syvecs.mjs`, invoked by `npm run build`. This generates the brand/detail HTML and `dist/syvecs-parts.js`; its adapter upserts by stable ID. No database migration is needed.

Presentation and interaction: `dist/syvecs.css`, `dist/syvecs.js`, `dist/assets/parts/syvecs/`, generated `dist/brands/syvecs/`. Existing-shop integration touches `dist/index.html`, `dist/parts.js` and `dist/parts.css`. Validation: `scripts/verify-syvecs.mjs`, updated `scripts/verify-site.mjs` and package verify command.

Run `npm run build` after changing the catalog, then `npm run verify`. Running the import twice leaves 18 unique Syvecs records. Unknown pricing is never converted into zero.

## Checks completed

- Build and all existing/new verification scripts passed; JavaScript syntax and Git whitespace checks passed. No separate lint/typecheck tooling exists in this static JavaScript project.
- Verified 18 unique IDs/SKUs, all six category memberships, 19 generated routes, local image/link paths, intrinsic dimensions, canonical metadata, valid Product structured data without offers/ratings, draft indexing flags and null commerce fields.
- Visited every product page in the rendered browser: correct title, specification list and quote form; no broken loaded images or horizontal overflow at desktop size; no browser console errors.
- Tested category counts 2/3/1/5/2/5, exact SKU search including punctuation, empty results and reset by changing search/filter values.
- Tested quote preparation with a sample Audi vehicle: SMS/email destinations and decoded message include the correct product ID, SKU, year/model/engine/region. No actual message was sent. Editing inputs hides the old prepared links.
- Checked responsive layouts at 1440×1000 and 390×844, including the brand catalog, Audi fitment/quote page and standalone detail page. No horizontal overflow.
- Existing shop: 18 Syvecs results, show-more pagination, exact SKU navigation to quote; original 28-turbo count, inline video visibility and original product modal checked. Existing branding, contacts, all 21 gallery records and assets pass regression verification.

## Owner review before production

Confirm permission to use the supplied brand, vehicle and hardware images, especially the shared 8Y1/8Y2 illustration. Confirm pricing if desired, actual stock, lead times, warranty/returns and installation offering. Otherwise quote-only pricing can remain.

Confirm exact kit revisions and fitment: Audi 8Y1 unusual literal SKU; Audi 8Y2 USDM `SYV-8Y2MAP` requirement; S12 two NTK interfaces versus conflicting summaries; S7D-4 four DI channels; S7D-8 four dedicated ignition outputs; S7Plus shared CAN/EGT resources. The preview preserves the package's resolved specs and buyer-facing caveats without publishing internal screenshot/review commentary.

Production publication requires explicit owner approval per the user's request. Remove preview banners/indexing exclusions only as part of that approved release, and retain all usage/fitment notices. A push to the production-connected branch would trigger Cloudflare deployment, so no push has been made.

## Release authorization — December 8, 2026

The owner explicitly approved production deployment and confirmed both the supplied image usage permissions and flagged fitment/specification details. The source publication statuses were changed to published, preview banners removed, indexable metadata enabled and a sitemap added. The previous preview findings above are retained as a historical record.
