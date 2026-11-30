# Shopify storefront integration — 2026-11-17

The existing custom frontend and community backend are retained. Shopify is the
source of product identity, titles, descriptions, images, variants, USD prices,
availability and inventory for mapped merchandise. A browser bag is a local
selection; continuing from order review creates a real Shopify cart and opens
its Shopify checkout. The website creates carts, never marks orders paid, and does not access
Shopify customer records. Shopify handles these during checkout.

## Store and permissions

- Store: `eb50s0-j8.myshopify.com`.
- Headless storefront: `429267`.
- Market context: United States (`US`), English (`EN`), USD.
- API version: `2026-10`.
- Enabled Storefront scopes: `unauthenticated_read_product_listings`,
  `unauthenticated_read_product_inventory`, `unauthenticated_read_checkouts`,
  `unauthenticated_write_checkouts`.
- Customers, customer tags, content, product tags, pickup locations, selling
  plans, bulk operations, bundles, installments and metaobjects are disabled.
- No Admin API credentials are required. The private Storefront token was not
  revealed or copied. Only the public Storefront token is used by the server.

## Configuration

Runtime variables (keep values out of source code and build output):

| Key | Purpose |
| --- | --- |
| `SHOPIFY_STORE_DOMAIN` | Exact `myshopify.com` host above |
| `SHOPIFY_STOREFRONT_PUBLIC_TOKEN` | Public Storefront API credential, stored as an encrypted production variable |
| `SHOPIFY_API_VERSION` | `2026-10` |

Local configuration is in the Git-ignored `.env.shopify.local`, mode `0600`.
Run `npm run dev:shopify` to load it explicitly. The local server listens only on
`127.0.0.1:57439`. Other modes do not implicitly load this credential file.
Production uses Vercel project `sugarat`; keep `APP_ORIGIN` and
`SUGARAT_SESSION_SECRET` unchanged so platform/community login remains bound to
its existing callback. Files matching `.env*` must be excluded from deployment.

## Product mapping

`server/shopify.js` maps Shopify handle `the-button` to the existing website
product ID `button-moon-silver`. Published accessory products are matched by a
Shopify variant SKU equal to their existing website ID, such as `P01`, `P13` or
`P05-ticket`. All variants of one accessory product must use the same website
product ID as their SKU; duplicate product mappings fail closed. Different
Shopify variants retain their own Shopify variant IDs and prices.

Publish actual merchandise to the Headless channel before expecting it to be
visible to this integration. Unmapped/unpublished website concepts keep their
editorial presentation, hide their planned prices and cannot be bought or
reserved. Do not import concept prices or fabricate inventory to enable buying.
Products with type `Website preview` are display-only even if stock is accidentally enabled. Their planned price is hidden and both purchase endpoints reject them.
An available-for-sale flag is authoritative; inventory quantity alone does not
override Shopify's continue-selling policy.

## Purchase flow and limits

`GET /api/store/status` reads the published Shopify catalog. A failure returns
Shopify mode with checkout disabled, never a legacy planned-price fallback.
`POST /api/checkout/quote` refreshes prices and availability, without requiring
the site's former commerce email login. `POST /api/checkout` validates the
reviewed unit amounts and resolves Shopify variant IDs on the server before
`cartCreate`. It rejects warnings, user errors, changed quantities/totals and
checkout URLs outside the configured store. Only merchandise subtotal is
reviewed here; Shopify calculates shipping, tax and final payment options.

Customer Account API and order history synchronization are outside the approved
scope. The account/order page directs buyers to their Shopify confirmation and
order-status email links, plus studio support. Community accounts remain a
separate platform service. Checkout return alone never marks an order paid or
clears the browser selection.

## Observed validation

- Live product: The Button, Shopify product `9231111389355`, variant
  `48674925346987`, title `银色`, USD 99, inventory 500, available for sale.
  Initial inventory was 0; only the merchant-authorized adjustment enabled sales.
- Authorized product/image/inventory query passed.
- Real empty and merchandise `cartCreate` passed; returned checkout host verified.
  Actual merchandise checkout reached the store password gate. No payment was attempted.
- Browser: real USD 99, In stock and Add to bag; live Ribbon Rosette — Preview
  uses its Shopify CDN image, hides price and cannot be purchased. Mobile width
  390 has document width 390, without horizontal overflow.
- `npm test`: 104/104 passed. The preview test needs local port permission;
  its initial sandbox-denied run is not a product failure.
- Portable build passed. Production deployment evidence is recorded separately
  in `docs/validation/shopify-2026-11-17/`.

After merchant instruction, The Button inventory was set to 500 and the live
Storefront API confirmed available-for-sale. Ribbon Rosette — Preview was
created as product `9232955113643`, SKU `P01`, type `Website preview`, with an
existing Shopify CDN image, zero inventory and continue-selling disabled. It
is published only to the Headless storefront. Website preview prices stay hidden.

The merchant later approved temporary free US Standard shipping until weight
and packaging measurements are known. Standard was changed from USD 8 with a
USD 70 free-shipping threshold to unconditional zero cost and saved in the US
market. The existing optional USD 15 Express rate is retained.

The new Vercel deployment `dpl_F92QLzBRjM3RxQsuYjWFsyG8BCCk` was built,
checked and promoted to `https://sugarat.vercel.app`. Production browser QA
confirmed adding the device, a USD 99 review, and actual Shopify cart creation.
The checkout then reached the store password page. The merchant approved
opening the store; Shopify requires a complete store address before its password
protection can be removed. Payment setup remains incomplete. No payment or
paid-order acceptance is claimed. The single QA bag item was removed.

Final production API checks: real quote USD 99 (200), stale-price checkout
rejected (409), preview purchase rejected (409), foreign-origin checkout rejected
(403). Both desktop and 390 px mobile layouts were checked.

Before replacement, production alias `sugarat.vercel.app` resolved to deployment
`dpl_AsaZAhH4hKZUvSL4RB5byrw5wdmj` at
`https://sugarat-2awx0bw5e-wangchuangs-projects.vercel.app`.

## Continuation validation — 2026-11-17, 15:58 CST

This section supersedes the password/address blocker above; earlier evidence is
retained as history. The store contact address was saved as Deotamade INC,
16192 Coastal Highway, Lewes, Delaware 19958, United States. Contact names and
phone numbers were not guessed or changed.

After explicit approval in the current chat, visitor password protection was
disabled and saved. Reloading preferences showed private mode off. The public
website's product → bag → USD 99 review → Shopify checkout flow passed, and a
new checkout displayed its contact, delivery and payment sections without a
password gate. No customer details, card information or order were submitted.
The single test bag item was removed afterward.

Shopify's default language and the store domain default were changed to English
for the US market. A fresh checkout then displayed English and United States,
with a USD 99 merchandise subtotal. No translation application was installed.
The existing store name and silver variant name remain as configured by the
merchant; changing the language does not translate merchant-authored content.

The production catalog still reports The Button USD 99, inventory 500, available;
Ribbon Rosette — Preview is display-only, zero inventory and unavailable.
The US market shows free Standard (3–5 business days) and optional USD 15 Express
(1–2 business days). Address-specific shipping and final tax were not tested.

**Payment activation remains pending.** Shopify Payments opens at step 4 of 6,
Account representative. Actual role, telephone and identity verification must
be checked by the merchant, followed by any remaining payout setup. Existing
personal details were not changed or copied into evidence. The setup tab is
left available for the merchant. A rendered card form is not proof of activated
payments or a successful paid order; no real or test payment was attempted.

No application code or deployment was changed in this continuation. Evidence:
`docs/validation/shopify-2026-11-17/continuation-result.json`,
`store-published.jpg`, `checkout-english.jpg`, and `default-english.jpg`.

## Website integration acceptance and merchant handoff — 2026-11-17

The merchant assigned payment-account onboarding to another person. Do not
continue the representative, identity, banking or account-security workflow as
part of website integration. The website continues to use the agreed headless
architecture: the existing site and community remain at
`https://sugarat.vercel.app`, and Shopify supplies merchandise and checkout.

The final production browser recheck passed:

- `/api/store/status` reports Shopify, a readable catalog and available checkout.
  The Button remains USD 99, inventory 500, available for sale.
- Adding two devices produces USD 198 in the browser bag and price review.
  Continuing creates a real Shopify cart on `eb50s0-j8.myshopify.com`.
  Its English checkout shows The Button, quantity 2 and subtotal USD 198.
- Ribbon Rosette — Preview remains zero-stock, display-only, with `Price pending`
  and a disabled `Preview only` button. It cannot be purchased.
- The bag started empty and the test line was removed after verification.

No buyer information, payment information or order was submitted during this
website-only recheck. Shipping and taxes still require a delivery address and
are not included in this subtotal acceptance. Payment activation and a paid
order remain outside this acceptance; `paymentsAvailable: null` is unchanged.
No application code, credentials, inventory, shipping rules or deployment were
changed in this recheck. The previously passing 104-test suite was not rerun
with unchanged code.

Evidence is in `docs/validation/shopify-2026-11-17/website-final-result.json`,
`website-final-product.jpg` and `website-final-checkout.jpg`.


## Payment activation follow-up and storefront copy — 2026-11-17

A read-only inspection of the merchant's logged-in Chrome session now shows
Shopify Payments accepting payments (收款功能已启用). The same page still shows
payout setup missing (结算打款：未设置 / 无法接收交易款项). This supersedes the
earlier step-4 activation status, but does not certify payout readiness. No
representative, identity, banking or payment configuration was changed.

The storefront already uses Shopify inventory and hosted checkout, so no new
payment gateway or credential was added. Updated the Shopify FAQ to describe
guest checkout and the confirmation-email order-status link, replacing the
legacy Stripe/account-history instructions for this provider. Legacy-provider
answers remain scoped to legacy mode. The review button now says “Continue to
secure checkout”. Search, footer, privacy and opt-in copy now describe new Button
releases and availability, rather than waiting for the first release. The opt-in
route, required consent and storage behavior are unchanged.

Local preview verified both Shopify FAQ answers and the updated subscription
form without submitting it. All 104 tests passed. The portable build passed.
The first sandboxed run could not listen on loopback; the authorized rerun
completed successfully. No paid order was attempted.

Published and aliased to `https://sugarat.vercel.app` as deployment
`dpl_GhBCVZyffDGBEwo4JZPZEwgYxg9g`. Production browser verification passed:
one device at USD 99 in bag, review and Shopify checkout; the hosted checkout
shows Credit card and PayPal. The updated FAQ is live. The test bag was restored
to empty. No buyer/payment details or order were submitted. Payment success,
address-specific shipping/tax and payouts are not part of this acceptance.
Evidence: `docs/validation/shopify-2026-11-17/payment-followup-result.json`.

## Demo shop parity and native bundles — 2026-11-27

The continuation completed the unfinished Shopify configuration in the existing
Chrome session. Shopify Bundles was already installed and the native bundle
already existed as a draft. Product `9266502140075`, handle
`button-twist-launch`, is now Active and published to Online Store and the
existing Headless channel. Each bundle contains one The Button and one Twist
Studio Shell, with six selectable Twist colours. All six bundle prices are
USD 129. The component quantities are managed in the official Bundles app;
bundle availability comes from Shopify, rather than a separate website stock
counter.

The live local storefront API returns 32 mapped products and 54 variant rows,
including six USD 45 Twist variants and six USD 129 bundle variants. All new
merchandise remains at zero inventory with unavailable status. The existing
Silver Button remains USD 99, inventory 500 and available. No inventory was
changed in this continuation.

Browser QA passed for all six bundle colours, their disabled Sold out buttons,
the USD 45 single-shell link and the USD 258 total for two sets. Live API checks
rejected quotes for all six sold-out bundle colours and rejected sold-out
bundle checkout with HTTP 409. The existing Button quote remained USD 99.
All 145 automated tests passed, including catalog transitions from sold-out to
available and use of the bundle's own Shopify variant ID and USD 129 price.

To restock, adjust actual component inventory in Shopify. The website reads
Shopify availability when loaded/refreshed, so no code deployment is required
for later inventory adjustments. A live restock/purchase transition and a paid
bundle order were not tested while actual shell stock remained zero.

Evidence: `docs/validation/shopify-bundles-2026-11-27/result.json`,
`local-six-color-set.jpg`, and `shopify-bundle-components.jpg` in that directory.
Deployment and production verification are recorded in the same result file.

The first production candidate was rolled back immediately after browser QA
found a runtime error in the CDN-transformed Twist image expression. The fix
precomputes the filename before constructing the supported template path. A
regression test now executes the transformed real shop module and verifies all
six image paths. The exact rebuilt production script was also executed and
checked in the browser before publication.

The corrected deployment is `dpl_DiZxdg98ngfTfJTdq9Njji3t4q2Y` at
`https://sugarat-m5pajgb2y-wangchuangs-projects.vercel.app`, promoted to
`https://sugarat.ai`. The uploaded shop script matches the browser-verified local
artifact byte for byte. Final production browser checks passed all six USD 129
bundle colours, their sold-out buttons and zero new shop errors. The existing
Button was added at USD 99, reviewed at USD 99 and successfully opened in the
real Shopify checkout at USD 99. No buyer/payment data or order was submitted;
the test bag was restored to empty. See `production-browser.json`,
`production-set.jpg`, `production-core-checkout.jpg` and `result.json` in the
evidence directory. The prior working deployment remains available for rollback.

## Original Twist 3D viewer restored — 2026-11-27

The original viewer calls `createTwistAssembly()` with the default material
catalogue `SugarOffer.twist.variants`. The Shopify adapter had removed that
public product reference, so assembly initialization failed and the original
viewer fell back to its photograph. Restored a getter pointing to the shared
Twist product in `BINEU_PRODUCTS`. That product keeps its original six material
palettes when Shopify updates price, availability, inventory, variant IDs and
media. When Shopify responds before the shop module initializes, the module
adds only the known material colours to those live variants, retaining their
commercial fields.

The 3D mesh, viewer, software fallback and Three.js bundle match the original
`Sugar-At-Website-Deploy-2.zip` byte for byte. Assembly code differs only in the
pre-existing CDN URL for its original branding texture. No replacement model
was made. Original assets and hashes are recorded in
`docs/validation/twist-3d-2026-11-27/original-assets.json`.

Local browser checks passed WebGL model rendering, keyboard orbit, all six
colours, photo/model switching, shell/device separation, enlargement, and actual
pointer dragging at 390 px width without horizontal overflow. The model and
Shopify USD 129 sold-out state remain synchronized for all six variants. The
147-test suite passed, including both catalogue/model initialization orders.
Final deployment and production browser evidence are in the same directory.

Production verification passed on deployment `dpl_FgN4MwSPv4gY2z9zWTW6j2tLRY3m`: WebGL rendering, six live Shopify colour choices, mobile pointer orbit, separation and enlargement. The original mesh has 58,254 vertices and 75,536 faces. All six bundles remain USD 129 and all six shells USD 45, currently sold out; no inventory was changed. Final evidence is `result.json`, `browser-result.json`, `production-3d-separated.jpg` and `production-mobile-3d.jpg` in the directory above.
