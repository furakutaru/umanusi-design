# Stripe Integration TODO

Hosted Stripe Checkout was added as a new endpoint (no Checkout Session call existed before).

## Values to Replace

The following values are placeholders and must be updated before going live.

No code placeholders remain. `success_url` is `${DOMAIN}/en/order/success?session_id={CHECKOUT_SESSION_ID}` and `cancel_url` is `${DOMAIN}/en/order/cancel` (pages: `src/app/(en)/en/order/{success,cancel}`; unused Japanese equivalents at `src/app/(ja)/order/{success,cancel}`). The success page is static text and does not verify the payment; check payments in the Dashboard or via a webhook.

Price IDs (14) are filled in [src/data/en/stripePrices.ts](src/data/en/stripePrices.ts) with the test-mode IDs. Swap them for live IDs before going live. If an ID is ever `price_...` again, `/api/checkout` returns `503 not_configured`.
`large-stand-30` (30 cm) has no Price on purpose: it is quote-only, and the endpoint returns `400 quote_required` for it. Logo Design is "from $399"; extra work is quoted separately.

**2026-12 price revision (done):** catalog.ts holds the new prices (stand set $349, card pack $299, tapestry $299, OTAKU SET $499, logo from $399, extra stand $24). TEST and LIVE Price IDs for these six items point to new Prices. Archive the old Prices in the Dashboard.

## Configured Parameters

These parameters were configured in Checkout Studio and are already set correctly.

**Files containing these parameters:**
- [src/app/api/checkout/route.ts](src/app/api/checkout/route.ts)

| Parameter | Value |
|-----------|-------|
| ui_mode | hosted_page (SDK `stripe@^23.2.0` is ≥ 21.0.0; use `hosted` if you ever downgrade below 21) |
| billing_address_collection | auto |
| phone_number_collection | enabled: true |
| automatic_tax | enabled: false |
| allow_promotion_codes | false |
| submit_type | auto |
| shipping_address_collection | allowed_countries: US, AU |
| consent_collection | terms_of_service: required |
| integration_identifier | hosted_web_0001 |
| origin_context | web |
| payment_method_collection | always (applied only when mode is `subscription`) |

## Setup

1. Dependency: `npm install stripe` (already added to `package.json`).
2. Add to `.env.local` (gitignored; do not use a `NEXT_PUBLIC_` prefix for secrets):
   ```
   STRIPE_SECRET_KEY=sk_test_...   # https://dashboard.stripe.com/test/apikeys
   DOMAIN=http://localhost:3000    # optional; falls back to SITE_URL in catalog.ts
   ```
   Set the same variables in Vercel for production (with live keys).
3. `consent_collection.terms_of_service: required` needs a Terms of Service URL set in the Dashboard: https://dashboard.stripe.com/settings/public (Public details).
4. Shipping is limited to US and AU, matching `REGIONS` in the catalog.
5. API version is intentionally not specified in the client.

## How it works

- `POST /api/checkout` takes JSON `{ packageId, options?: [{ id, quantity? }] }`, validates it against `catalog.ts` (options must belong to the package; 200/500 cards and the stand sizes are mutually exclusive), builds `line_items` (package + option Prices) and returns `{ ok: true, url }`. The client then does `window.location = url`.
- `packageId` and chosen options are also stored in the Session `metadata`.
- It is not yet wired into the existing order flow (`/api/contact/en-order` and `PAYMENT_LINKS` in the catalog); nothing in the UI calls it yet.
- `POST /api/stripe/webhook` ([src/app/api/stripe/webhook/route.ts](src/app/api/stripe/webhook/route.ts)) verifies the signature and, on `checkout.session.completed` / `checkout.session.async_payment_succeeded` with `payment_status = paid`, (1) adds a "paid" record to Airtable, (2) emails the owner the order, shipping address and phone, and (3) emails the customer the "next steps" message (reply-to `ec.yuma@gmail.com`).
- Stripe may deliver an event more than once. A failure on only one of Airtable / owner mail still returns 200 (no retry); only when both fail does it return 500 so Stripe retries. A retry can resend the customer mail.

## Webhook setup

1. Stripe Dashboard (sandbox for testing) > Developers > Webhooks (event destinations) > add an endpoint:
   - URL: `https://www.umanusi-design.com/api/stripe/webhook` (production) or your preview URL.
   - Events: `checkout.session.completed` and `checkout.session.async_payment_succeeded`.
2. Copy the signing secret (`whsec_...`) into the environment as `STRIPE_WEBHOOK_SECRET` (Vercel env vars; `.env.local` for local).
3. Sandbox and live have separate endpoints and secrets. Create both, and set the live secret together with the live `STRIPE_SECRET_KEY` on production.
4. Mail needs `RESEND_API_KEY`, `NOTIFY_FROM_EMAIL`, `NOTIFY_TO_EMAIL`; Airtable needs `AIRTABLE_TOKEN`, `AIRTABLE_BASE_ID`. The webhook returns 503 until `STRIPE_WEBHOOK_SECRET` is set.
5. Local testing needs the Stripe CLI (`stripe listen --forward-to localhost:3000/api/stripe/webhook`), which prints the local `whsec_...`.

## Testing

- Use test mode keys (`sk_test_...`).
- Success: `4242 4242 4242 4242`; declined: `4000 0000 0000 0002`; 3D Secure: `4000 0025 0000 3155`. Any future expiry, any CVC.
- Local webhook testing: `stripe listen --forward-to localhost:3000/api/webhook`.

## Next steps

- Create Products/Prices in the Dashboard and replace `price_...`.
- Add webhook fulfilment and order tracking (e.g. Airtable, as `en-order` does).

## Resources

- https://support.stripe.com
- https://docs.stripe.com/mcp
