# Shopping cart and ISV solutions (merchant path)

## Goal
Merchants who take payments through a shopping cart or ISV platform get a clear way to switch that cart from Authorize.net to Visa Acceptance, with a dedicated guide for five platforms and a general path for everything else.

## What merchants see
- A new "Carts" page in the merchant navigation (`/merchant/carts`), with six choices: Shopify, WooCommerce, OpenCart, Adobe Commerce (Magento), Salesforce Commerce Cloud and Other cart or platform.
- Each of the five named platforms links to its own step-by-step guide, which works like the existing guides (prerequisites, numbered steps, "Authorize.net used to…" notes, how to confirm it worked, tick boxes, Export).
- Each guide covers: finding the current Authorize.net plugin or app and its settings, getting Visa Acceptance credentials, installing or enabling the Visa Acceptance option for that platform, matching settings (capture mode, address and security-code checks, wallets), what happens to saved cards and subscriptions inside the cart, a test order and refund, switching over, and removing the old plugin.
- "Other" leads to a general guide: check whether your cart has a Visa Acceptance plugin, ask your cart provider or developer, or fall back to Pay by Link or Unified Checkout.
- The merchant assessment and AI plan gain a "Which shopping cart do you use?" question; the plan adds a "Switch your cart's payment plugin" step linked to the matching guide.
- Acquiring and Tech Integrator paths do not show this section.

## Technical details
- `src/lib/migration/howto.ts`: six new merchant guides (`cart-shopify`, `cart-woocommerce`, `cart-opencart`, `cart-adobe-commerce`, `cart-salesforce`, `cart-other`), kind `lowcode`, area `hosted`.
- `src/lib/migration/content.ts`: a typed `carts` list (id, name, guideId) and five comparison rows "Authorize.net plugin for X → Visa Acceptance option for X" linked via `guideId`.
- `src/lib/migration/track.ts`: add "Carts" to merchant nav only; `carts` added to merchant areas so track switching drops to home for partners.
- New route `src/routes/$track.carts.tsx` returning not-found for non-merchant tracks.
- `answers.ts` / `$track.assess.tsx` / `recommend.ts`: optional `cart` answer adds a cart step to the merchant plan.
- `src/lib/ai-plan/schema.ts` + `plan.server.ts` (still rule-based mock): `cart` field and step with guide link.
- Tests: every cart links to an existing merchant guide; cart step appears only for merchants; partners get not-found on `/carts`.
- AGENTS.md rule: cart list lives in content.ts and is merchant-only.

## Open questions
- Official names and availability of each platform's Visa Acceptance plugin or app (e.g. whether Shopify uses a Visa Acceptance app or a Cybersource gateway) need Visa Acceptance review; guides will mark these as "confirm with Visa Acceptance".
