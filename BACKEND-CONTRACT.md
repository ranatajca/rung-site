# Brief: rung.wearlab.io website (for the website agent)

Repo: **github.com/ranatajca/rung-site** (GitHub Pages, CNAME rung.wearlab.io already set).
DNS: GoDaddy CNAME `rung` → `ranatajca.github.io`. Never move the nameservers.
You own the site's pages, layout and copy. I (the Rung backend) will connect the signup and billing later
through the hooks below. Build the UI now with those hooks stubbed, so I only change config, not your pages.

## What Rung is (for the copy)
A Shopify app that texts a store's shoppers (iMessage, with SMS fallback) as an AI sales rep in the store's
voice. It recovers abandoned checkouts, prompts reorders before a shopper runs out, and answers shoppers'
questions. It hands sensitive questions to the store's team. It is one ongoing two-way conversation per
shopper, not blasts. The merchant approves every discount. It only texts shoppers who opted in, honours
STOP instantly, and respects quiet hours and frequency limits.
**Pricing:** no setup fee, no monthly fee, no per-message fee. Stores pay only on orders Rung brings in:
orders that used a Rung link or a Rung discount code. Some usage is free to start (exact amount TBD; leave
a placeholder).
**Who it's for:** Shopify stores selling repeat-purchase products (supplements, beauty, apparel, food,
pets, fitness).

**Hard rules for the copy:**
- Write original copy and design. Do NOT reuse anything from maax.ai: no wording, names, examples, layout
  or visuals.
- No invented stats, customer logos, testimonials or revenue claims. Use placeholders until we have real
  pilot numbers.
- Don't claim "HIPAA compliant", "TCPA certified", "SOC 2" or anything similar.

## Pages
1. **Home** (`/`): what it does, how it works in 3 steps (connect store → approve offers → see orders it
   brought in), the pay-on-results pricing, FAQ, and a "Get started" button → `/start`.
2. **Get started** (`/start`): the signup form. See the contract below.
3. **Billing** (`/billing`): card form. See the contract below.
4. **Welcome** (`/welcome`): "You're connected", with a button to open Rung in Shopify admin.
5. **Privacy** (`/privacy`) and **Terms** (`/terms`): already in the repo. They're generated from the
   backend repo. Restyle them freely, but never edit the wording.
6. **Footer on every page:** Privacy · Terms · Contact: privacy@wearlab.io · "Rung is operated by NOVAP
   Peptides LLC".

## Signup flow contract (the backend hooks)
Put one config block in the site, e.g. `/assets/config.js`:
```js
window.RUNG = {
  APP_URL: "https://APP-URL-TBD",       // I'll fill this in when the backend is deployed
  STRIPE_PUBLISHABLE_KEY: "pk_test_TBD" // I'll fill this in too
};
```

**Step 1 + 2, `/start`:** a form with two fields:
- `email`: work email, required.
- `shop`: store address. Accept `mystore.myshopify.com`, `mystore` or a full URL. Normalise it to
  `mystore.myshopify.com` before sending.
- A required checkbox: "I agree to the [Terms](/terms) and [Privacy Policy](/privacy)".

On submit, redirect the browser (a plain GET redirect, no fetch):
```
{APP_URL}/start?email={email}&shop={shop}&terms=1
```
The backend creates the account, records that the terms were accepted, and sends the user through
Shopify's install screen. When install finishes, the backend redirects to:
```
https://rung.wearlab.io/billing?s={session_token}
```

**Step 3, `/billing`:** a Stripe Payment Element in *setup* mode (saves a card, charges nothing now).
- On load: `GET {APP_URL}/api/billing/setup-intent?s={session_token}` returns
  `{ clientSecret, storeName, freeAllowanceText }`.
- Show: "You'll only be charged for orders Rung brings in" plus `freeAllowanceText`.
- Mount the Stripe Payment Element with `clientSecret` and `STRIPE_PUBLISHABLE_KEY`, then call
  `stripe.confirmSetup({ elements, confirmParams: { return_url: "https://rung.wearlab.io/welcome?s={session_token}" } })`.
- Show Stripe's error message inline if it fails.

**Step 4, `/welcome`:** read `s` from the URL and call
`GET {APP_URL}/api/onboarding/status?s={session_token}`, which returns `{ storeName, adminUrl, ready }`.
Show "You're connected" and a button linking to `adminUrl` (Rung inside Shopify admin).

**Until the backend is live,** mock these: `/start` can just show a "Thanks, we'll be in touch" state,
and `/billing` / `/welcome` can render with fake data when `APP_URL` contains `TBD`.

## Don'ts
- No analytics or tracking pixels without asking first. If added later, they need a cookie notice.
- Don't collect payment details anywhere except the Stripe Payment Element.
- Don't put API keys other than the Stripe *publishable* key in the site. The repo is public.
