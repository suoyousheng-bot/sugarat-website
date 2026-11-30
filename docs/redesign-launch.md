# Redesign launch checklist

`redesign-input/` contains the storefront source required for the Vercel build and is included in this repository. Run `npm ci` and `npm run build:vercel` from a clean checkout. The Vercel output is `dist/vercel-public`. When importing a new design archive, run `node scripts/stage-redesign.mjs /path/to/design.zip` and review the resulting storefront changes in a pull request.

For Preview and Production use a persistent Cloudflare D1 database for each environment. Apply the SQL migrations in `drizzle/` in order, then set `CF_D1_ACCOUNT_ID`, `CF_D1_DATABASE_ID` and a server-only `CF_D1_API_TOKEN` with D1 write access. Keep the existing Shopify and session configuration. Create a separate domain-scoped Resend send-only key for deployment; do not upload the local QA key. Configure `RESEND_API_KEY`, `EMAIL_FROM` and `TAWK_TICKET_EMAIL` server-side. See [ticket setup](tawk-ticket-intake.md).

Run `node scripts/check-launch.mjs` with the target settings securely loaded. It checks configuration presence and the ticket schema without sending email.

The Vercel build optimizes only its generated output: it omits unreferenced legacy title artwork and reuses byte-equivalent WOFF font tables without subsetting. It uses lossless encoding for still PNG and WebP files, keeping only smaller results with identical decoded pixels, dimensions, and preserved color and orientation. Animated images, JPEGs, PDFs and firmware downloads are not changed.

Before promoting to the primary domain:

- Deploy a Vercel preview, leaving the current production deployment intact. Check the redesign, old Playground deep links, IDE manifest, Shopify products and policy links, and Tawk chat.
- Submit synthetic quote and support forms from Preview. Verify both tickets in Tawk and test the recipient of a reply using an inbox you control. No real customer details.
- Validate platform login on an approved callback domain, checkout with an authorized test, and browser installation on supported hardware. Confirm applicable shipping and return policies separately.
- Record the current production deployment URL before promoting. Roll back to it if any smoke check fails. No DNS change is needed to promote within the existing Vercel project.

## Play restoration — 2026-11-28

Production `dpl_GzgAS6rykrAFpm6ry2jBf5CdJCMX` restores the original round-record feature, download chart and interactive Black Wolf showcase while retaining the live community catalog, detail and install flow. The chart uses published application covers and real download counts from all listed releases. Product 45 (`sugarat_wolf`) was renamed from Wolf Companion to Black Wolf to match the original design; its existing v1.1.0 firmware and other metadata are preserved. No firmware was uploaded or installed.

150 tests and the full Vercel build passed. Desktop and 390 px mobile preview checks passed; production screenshots and metadata evidence are in `validation/play-layout-2026-11-27/`. Rollback: `dpl_FgN4MwSPv4gY2z9zWTW6j2tLRY3m`.
