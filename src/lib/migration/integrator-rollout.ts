export const integratorRolloutPhases = [
  {
    id: "discover",
    number: "01",
    title: "Discover merchants and scope the move",
    goal: "Build one merchant-by-merchant inventory of accounts, people, reports, integrations and stored data before committing dates.",
    nextSteps: [
      "Export the merchant inventory and assign a technical, business and support owner to every merchant.",
      "Flag CIM, ARB, custom reporting and multi-site merchants for longer lead times and later waves.",
    ],
  },
  {
    id: "foundation",
    number: "02",
    title: "Establish the technology partner foundation",
    goal: "Register the solution, choose merchant authentication and prove isolated sandbox access before changing merchant-facing software.",
    nextSteps: [
      "Register the test Solution and confirm OAuth 2.0 or partner-solution-key availability with the partnership contact.",
      "Run the same sandbox authorization for two merchants and verify that each appears under its own transacting MID.",
    ],
  },
  {
    id: "build",
    number: "03",
    title: "Build and package the platform integration",
    goal: "Replace merchant payment paths with supported Visa Acceptance integrations and release them behind merchant-scoped controls.",
    nextSteps: [
      "Complete checkout, payment, link, webhook and cart adapter work against the linked integrator guides.",
      "Release with both providers supported, per-merchant activation, redacted logs and a tested no-release rollback.",
    ],
  },
  {
    id: "stored-data",
    number: "04",
    title: "Move stored data and prepare each merchant",
    goal: "Coordinate secure card transfers, rebuild recurring schedules and finish merchant authorization and readiness tasks.",
    nextSteps: [
      "Confirm a manual per-merchant move for existing CIM profiles and ARB subscriptions; no export steps are provided.",
      "Require a signed readiness checklist covering token counts, subscriptions, webhooks, support and rollback.",
    ],
  },
  {
    id: "pilot",
    number: "05",
    title: "Validate the solution and pilot real merchants",
    goal: "Pass Visa Acceptance solution validation, then prove payment operations and reconciliation with a small representative merchant group.",
    nextSteps: [
      "Submit the test Solution ID and validation evidence, then create separate production Solution and credentials.",
      "Run one controlled live order and follow-on action per pilot merchant and reconcile through settlement.",
    ],
  },
  {
    id: "waves",
    number: "06",
    title: "Roll out in waves and close the old paths",
    goal: "Scale only after each wave meets its payment, webhook, reporting and support gates, while preserving per-merchant rollback.",
    nextSteps: [
      "Pause the next wave if approval, webhook, reconciliation or support thresholds are missed.",
      "After the final wave, retire old payment paths without deleting historical orders, request IDs or audit mappings.",
    ],
  },
] as const;

export type IntegratorRolloutPhaseId = (typeof integratorRolloutPhases)[number]["id"];

export interface IntegratorRolloutMapping {
  merchantGuideId: string;
  integratorGuideId: string;
  phase: IntegratorRolloutPhaseId;
  risk: string;
  mitigation: string;
  nextStep: string;
}

/** Every merchant guide has one explicit place in the reusable integrator rollout. */
export const integratorRolloutMappings: IntegratorRolloutMapping[] = [
  // 01 — Discover
  { merchantGuideId: "portal-setup", integratorGuideId: "int-onboarding", phase: "discover", risk: "A merchant is treated as ready before its account, products or environment are actually enabled.", mitigation: "Track application, authorization, product enablement and testing as separate states for each merchant.", nextStep: "Classify every merchant as new account, existing account or reseller-managed and record its required products." },
  { merchantGuideId: "users-roles", integratorGuideId: "int-onboarding", phase: "discover", risk: "Shared logins or excessive support permissions expose one merchant's data to another merchant or to too many staff.", mitigation: "Define merchant administrator, platform support and read-only roles with individual accounts and least privilege.", nextStep: "Inventory merchant and platform users and assign an owner for role recreation and access review." },
  { merchantGuideId: "reports-recon", integratorGuideId: "int-reporting", phase: "discover", risk: "Finance discovers missing fields, totals or historical data only after the old account is closed.", mitigation: "Inventory report consumers and retain Authorize.net history and access needed for older payments.", nextStep: "Collect each merchant's settlement, refund, fee and reconciliation reports and map their required fields." },
  { merchantGuideId: "reporting-api", integratorGuideId: "int-reporting", phase: "discover", risk: "Unscoped or duplicate reporting jobs mix merchant data or import the same file twice.", mitigation: "Require authorized merchant scope and idempotent report-file imports in every replacement job.", nextStep: "List all reporting calls, schedules, downstream systems and merchant filters before building the replacement." },
  { merchantGuideId: "stored-data-plan", integratorGuideId: "int-stored-data", phase: "discover", risk: "Unconfirmed manual per-merchant moves and ARB billing dates become the critical path too late.", mitigation: "Start CIM/ARB discovery first and schedule those merchants separately from simple payment-only moves.", nextStep: "Count saved profiles, cards and subscriptions per merchant and identify every system holding their old IDs." },

  // 02 — Foundation
  { merchantGuideId: "mle-setup", integratorGuideId: "mle-setup", phase: "foundation", risk: "Encryption keys from different accounts, or keys shared across merchants, break decryption or expose responses.", mitigation: "Create signing and response encryption keys in the same account per environment and keep them in the server secret store.", nextStep: "Turn on encryption in the developer kit for one sandbox merchant and confirm a decrypted authorization." },
  { merchantGuideId: "sandbox-keys", integratorGuideId: "int-credentials", phase: "foundation", risk: "Partner organization, credential owner and transacting merchant IDs are confused, routing payments incorrectly.", mitigation: "Keep the three values in distinct server-side fields and test two merchants plus a cross-merchant rejection case.", nextStep: "Register the test Solution and complete OAuth 2.0 or partner-solution-key setup with separate environment credentials." },

  // 03 — Build and package
  { merchantGuideId: "pay-by-link", integratorGuideId: "int-paylink", phase: "build", risk: "A hosted link is shared across merchants or points to the wrong environment.", mitigation: "Store link ID, URL, merchant ID and environment together and verify two-merchant sandbox isolation.", nextStep: "Implement fixed-price and customer-set-price link creation only for the merchant flows that need them." },
  { merchantGuideId: "replace-button", integratorGuideId: "int-paylink", phase: "build", risk: "Old Authorize.net buttons, emails and QR codes remain after the merchant switches.", mitigation: "Inventory every old destination and replace it only after the new hosted payment reconciles.", nextStep: "Add merchant-scoped Pay by Link URL, button and QR-code outputs to your software." },
  { merchantGuideId: "invoicing-setup", integratorGuideId: "int-paylink", phase: "build", risk: "A payment link replaces the payment page but loses invoice branding, reminders, numbering or partial-payment behavior.", mitigation: "Run a separate invoicing gap review instead of assuming Pay by Link reproduces every invoice feature.", nextStep: "Document invoice features in use and map them to the appropriate enabled Visa Acceptance product before development." },
  { merchantGuideId: "unified-checkout", integratorGuideId: "int-checkout", phase: "build", risk: "A capture context, browser session or completed result is reused across merchants.", mitigation: "Create a session for one merchant and order, and verify browser and webhook results against that merchant's MID.", nextStep: "Build POST /uc/v1/sessions and the current VAS.UnifiedCheckout browser flow for a partner-hosted checkout." },
  { merchantGuideId: "sim-replace", integratorGuideId: "int-checkout", phase: "build", risk: "SIM fingerprint and relay behavior is ported instead of replaced, leaving old payment and return-path assumptions.", mitigation: "Replace the form and fingerprint flow with Unified Checkout sessions, server verification and webhooks.", nextStep: "Find every SIM form and relay URL in merchant configurations and assign each to the new checkout adapter." },
  { merchantGuideId: "dpm-replace", integratorGuideId: "int-checkout", phase: "build", risk: "Raw card fields or relay posts remain in your platform and expand PCI scope.", mitigation: "Remove DPM card inputs and use hosted Unified Checkout fields with no card data in platform logs.", nextStep: "Replace each DPM checkout with secure hosted payment fields and a server-verified result." },
  { merchantGuideId: "accept-js", integratorGuideId: "int-checkout", phase: "build", risk: "Accept.js opaqueData handling remains incompatible with the new transient-token and checkout lifecycle.", mitigation: "Replace the browser tokenization flow rather than translating the old opaqueData object.", nextStep: "Remove Accept.js and implement Unified Checkout; consider Flex Microform only when reviewed code proves Unified Checkout cannot meet a requirement." },
  { merchantGuideId: "accept-ui", integratorGuideId: "int-checkout", phase: "build", risk: "AcceptUI buttons and response handlers stay on merchant pages and keep returning Authorize.net payment nonces.", mitigation: "Search every merchant template for the AcceptUI script and button, and replace each with a merchant-scoped Unified Checkout session.", nextStep: "Swap the hosted pop-up card form for Unified Checkout card entry and verify the result on your server." },
  { merchantGuideId: "accept-customer", integratorGuideId: "int-stored-data", phase: "build", risk: "Accept Customer profile pages are removed before saved cards move, so customers lose access to their saved payment methods.", mitigation: "Move Customer Information Manager profiles first, then replace each hosted profile page with Unified Checkout saved cards and a merchant-scoped card list.", nextStep: "List every page that requests a hosted profile token and design its saved-card replacement per merchant." },
  { merchantGuideId: "legacy-replace", integratorGuideId: "int-payments", phase: "build", risk: "AIM, SIM, DPM and SOAP rewrites miss old scheduled jobs or indirect plugin calls.", mitigation: "Search code and configuration for every legacy endpoint and include background jobs in sandbox regression tests.", nextStep: "Complete the legacy inventory and rewrite direct transaction calls against the multi-merchant REST adapter." },
  { merchantGuideId: "rest-payment", integratorGuideId: "int-payments", phase: "build", risk: "Retries, follow-ons or wrong merchant routing create duplicate or incorrectly attributed payments.", mitigation: "Use stable operation references, stored request IDs, merchant-scoped contexts and idempotent webhook handling.", nextStep: "Implement and test sale, authorize, capture, refund and void for two sandbox merchants." },
  { merchantGuideId: "webhooks", integratorGuideId: "int-webhooks", phase: "build", risk: "Unsigned, encrypted, duplicated or out-of-order events corrupt merchant order state.", mitigation: "Verify v-c-signature, configure MLE, route by organizationId and deduplicate by webhookId.", nextStep: "Build the shared receiver and create a merchant-scoped subscription during each merchant's onboarding." },
  { merchantGuideId: "cart-shopify", integratorGuideId: "int-plugin", phase: "build", risk: "Store-specific app environment, product enablement or full-only capture/refund behavior is missed during rollout.", mitigation: "Keep configuration per store and include documented Shopify feature limits in merchant acceptance tests.", nextStep: "Package Shopify settings and a per-store activation checklist in your plugin or managed rollout process." },
  { merchantGuideId: "cart-woocommerce", integratorGuideId: "int-plugin", phase: "build", risk: "WordPress upgrades expose credentials, lose old settings or change order status behavior.", mitigation: "Test clean install and every supported upgrade with separate REST keys, Response MLE and order lifecycle checks.", nextStep: "Add WooCommerce environment, credential-reference and activation controls to the release configuration." },
  { merchantGuideId: "cart-opencart", integratorGuideId: "int-plugin", phase: "build", risk: "Only one required module is installed or sandbox mode remains enabled at go-live.", mitigation: "Verify Cybersource Configuration and Cybersource Unified Checkout independently and gate production on Sandbox Mode Disabled.", nextStep: "Create an OpenCart installation and configuration checklist for both required modules." },
  { merchantGuideId: "cart-adobe-commerce", integratorGuideId: "int-plugin", phase: "build", risk: "Composer deployment, caches or unsupported void/multi-shipping behavior disrupt merchant order operations.", mitigation: "Test the versioned deployment and feature-gap runbook on staging before enabling a merchant.", nextStep: "Package the VisaAcceptanceSolutions_Payment deployment and merchant configuration as a reversible release." },
  { merchantGuideId: "cart-salesforce", integratorGuideId: "int-plugin", phase: "build", risk: "Cartridge path, metadata, Response MLE, webhooks or custom order-management steps differ by site.", mitigation: "Version and test each site's cartridge and metadata changes, and restrict test-only endpoints and groups.", nextStep: "Create a per-site Salesforce release manifest and production readiness checklist." },
  { merchantGuideId: "cart-other", integratorGuideId: "int-plugin", phase: "build", risk: "An unsupported cart is assumed to have a compatible plugin or portable saved-card tokens.", mitigation: "Confirm a supported integration path and handle custom adapters and stored data as separate work items.", nextStep: "Record platform/version ownership and choose official plugin, custom Unified Checkout or Pay by Link per merchant." },

  // 04 — Stored data and merchant readiness
  { merchantGuideId: "recurring-move", integratorGuideId: "int-stored-data", phase: "stored-data", risk: "Customers are charged twice or missed when ARB and replacement subscriptions overlap.", mitigation: "Confirm the manual per-merchant move, coordinate the old and new schedules, and reconcile amounts and next charge dates before activation.", nextStep: "Group each merchant's schedules into plans and write its freeze, activation and first-cycle reconciliation runbook." },
  { merchantGuideId: "cim-tokens", integratorGuideId: "int-stored-data", phase: "stored-data", risk: "Raw cards are exposed or a token mapping is imported into the wrong merchant vault.", mitigation: "Confirm manual-move readiness for this merchant and enforce merchant-scoped identifiers, vault permissions and uniqueness checks.", nextStep: "Confirm each merchant’s new customer identifiers and validate their scope; ask when values are not shown." },
  { merchantGuideId: "arb-api", integratorGuideId: "int-stored-data", phase: "stored-data", risk: "Plan, customer-token and original-transaction fields are mapped incorrectly when recreating subscriptions by API.", mitigation: "Follow the documented TMS-to-subscription field mapping and test create, update, cancel and failure events per merchant.", nextStep: "Replace ARB create/update/cancel/status calls with merchant-specific plans and Recurring Billing API calls." },

  // 05 — Validate and pilot
  { merchantGuideId: "vt-basics", integratorGuideId: "int-rollout", phase: "pilot", risk: "Merchant staff can take a payment but cannot correctly void, refund or find it later.", mitigation: "Include staff payment correction and request-ID lookup in pilot sign-off, not only developer API tests.", nextStep: "Have each pilot merchant complete a sale and its planned void or refund through the operating flow staff will use." },
  { merchantGuideId: "fraud-rules", integratorGuideId: "int-payments", phase: "pilot", risk: "New fraud statuses or review outcomes are treated as simple approvals or declines.", mitigation: "Add pending-review, rejection and subsequent webhook outcomes to the solution validation and pilot test matrix.", nextStep: "Map fraud-related statuses to internal order states and run the pilot scenarios before enabling broad traffic." },

  // 06 — Waves and close-out
  { merchantGuideId: "cutover", integratorGuideId: "int-rollout", phase: "waves", risk: "A failed wave has no safe rollback, or old access is removed before historical refunds and reconciliation are covered.", mitigation: "Keep a tested merchant-scoped rollback and explicit wave gates; retire old paths only after close-out requirements are met.", nextStep: "Assign wave owners and thresholds, then run controlled production checks and settlement reconciliation for every wave." },
];

export function rolloutMappingsForPhase(phase: IntegratorRolloutPhaseId): IntegratorRolloutMapping[] {
  return integratorRolloutMappings.filter((mapping) => mapping.phase === phase);
}
