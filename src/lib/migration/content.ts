import { smbHelp } from "./smb-help";
import { apiReferenceLinks } from "./api-crosswalk";
import type { Cart, AreaGuide, Audience, CompareAreaId, Mapping, Resource, IsvReplacement } from "./types";
import { expandAreaGuides, expandCarts, expandMappings, expandResources } from "./terminology";

export const compareAreaIds = ["portal", "hosted", "api", "isv"] as const satisfies readonly CompareAreaId[];
export const compareAreaNames: Record<CompareAreaId, string> = {
  portal: "Portal Interactions",
  hosted: "Hosted Solutions",
  api: "Application Programming Interfaces (APIs)",
  isv: "Independent Software Vendor (ISV) Solutions",
};

/** Listing evidence is separate from installed-version compatibility and tested merchant support. */
export const isvReplacements: IsvReplacement[] = [
  { id: "adobe-commerce", platform: "Adobe Commerce", product: "Visa Acceptance Solutions for SMB", status: "Marketplace listing", url: "https://commercemarketplace.adobe.com/cybersource-module-visa-acceptance-smb.html", notes: "Use this SMB replacement listing. Check its package, supported store versions and installation instructions; do not assume an earlier Cybersource module uses the same settings." },
  { id: "opencart", platform: "OpenCart", product: "Visa Acceptance Solutions (SMB) Payments Extension", status: "Marketplace listing", url: "https://www.opencart.com/index.php?route=marketplace/extension/info&extension_id=49665&filter_member=Visa%20Acceptance", notes: "SMB extension with Unified Checkout. Follow this listing's version-specific instructions rather than assuming the earlier two-module installation applies." },
  { id: "prestashop", platform: "PrestaShop", product: "Visa Acceptance Solutions (SMB)", status: "Marketplace listing", url: "https://addons.prestashop.com/en/payment-card-wallet/98860-visa-acceptance-solutions-smb.html", notes: "A replacement module is listed. Check store compatibility and the module documentation before switching payments; a dedicated move walkthrough is not yet included." },
  { id: "shopify", platform: "Shopify", product: "Visa Acceptance for SMB", status: "Marketplace listing", url: "https://apps.shopify.com/visa-acceptance-solutions-smb", notes: "Use the SMB payment app listing, not the earlier Cybersource or CAS app links. Confirm test and production connection instructions for this app." },
  { id: "woocommerce", platform: "WooCommerce", product: "Visa Acceptance Solutions (SMB)", status: "Marketplace listing", url: "https://wordpress.org/plugins/visa-acceptance-solutions-smb/", notes: "Official WordPress plugin by Visa Acceptance Solutions. Configure it in WooCommerce > Settings > Payments > Visa Acceptance Solutions (SMB); test and production require separate credentials." },
  { id: "netsuite", platform: "Oracle NetSuite enterprise resource planning (ERP)", product: "Visa Acceptance Solutions SuiteApp for Oracle NetSuite", status: "Documented integration", url: "https://docs.visaacceptance.com/smb/experience/tech-partner/plugins/oracle-netsuite/overview-oracle-netsuite/", notes: "Official SMB documentation covers SuitePayments integration, reporting and invoicing. A marketplace installation link and dedicated move walkthrough remain to be confirmed." },
  { id: "quickbooks", platform: "QuickBooks Accounting", product: "Replacement connector to be determined", status: "To be determined", notes: "No direct Visa Acceptance for SMB replacement connector confirmed in the sources reviewed. Confirm the QuickBooks edition and connector provider before planning payment or bookkeeping synchronization." },
  { id: "sage", platform: "Sage Accounting", product: "Replacement connector to be determined", status: "To be determined", notes: "No direct Visa Acceptance for SMB replacement connector confirmed in the sources reviewed. Confirm the Sage product and connector provider; a third-party Cybersource connector is not automatically an SMB replacement." },
];
export const isvReplacementById = (id: string) => isvReplacements.find((item) => item.id === id);

export const mappings: Mapping[] = expandMappings([
  // Portal
  { id: "account-setup", guideId: "portal-setup", area: "portal", compareArea: "portal", audience: "merchant", authnet: "Merchant Interface account settings and activation", vas: "Visa Acceptance for SMB Portal sandbox and production account setup", notes: "Set up both environments, verify profile and business details, configure currency and users, then run sandbox and controlled live-payment checks.", effort: "Medium" },
  { id: "vt", guideId: "vt-basics", area: "portal", compareArea: "portal", audience: "merchant", authnet: "Merchant Interface > Virtual Terminal", vas: "Visa Acceptance for SMB Portal > Virtual Terminal", notes: "Configure default fields, AVS/CVV rules and receipt settings before go-live.", effort: "Low" },
  { id: "search", guideId: "reports-recon", area: "portal", compareArea: "portal", audience: "merchant", authnet: "Transaction Search / Unsettled Transactions", vas: "Visa Acceptance for SMB Portal > Transaction Management > Search", notes: "Search by request ID instead of Trans ID; old history stays in Authorize.net.", effort: "Low" },
  { id: "reports", guideId: "reports-recon", area: "portal", compareArea: "portal", audience: "merchant", authnet: "Reports (Settlement, Statistics, Batch)", vas: "Visa Acceptance for SMB Portal > Reports (Payment Batch Detail, Transaction Request, Conversion)", notes: "Rebuild scheduled reports; map batch IDs for reconciliation.", effort: "Medium" },
  { id: "users", guideId: "users-roles", area: "portal", compareArea: "portal", audience: "merchant", authnet: "User Administration (Account Owner, Admin, Roles)", vas: "Visa Acceptance for SMB Portal > Account Management > Users & Roles", notes: "Recreate roles with least-privilege permissions; enable MFA.", effort: "Low" },
  { id: "fraud", guideId: "fraud-rules", area: "portal", compareArea: "portal", audience: "merchant", authnet: "Advanced Fraud Detection Suite (AFDS)", vas: "Decision Manager / Fraud Management Essentials", notes: "Translate filters into rules; run in passive mode first.", effort: "Medium" },
  // Portfolio
  { id: "reseller", guideId: "hierarchy", area: "portfolio", compareArea: "portal", audience: "acquirer", authnet: "Reseller Interface", vas: "Visa Acceptance for SMB Portal (partner access) (portfolio & merchant hierarchy)", notes: "Model partner org > merchant org > MIDs before boarding.", effort: "Medium" },
  { id: "boarding", guideId: "boarding", area: "portfolio", compareArea: "api", audience: "acquirer", authnet: "Merchant application / manual boarding", vas: "Merchant Boarding API + boarding templates", notes: "Automate KYC payloads, processor setup and product enablement.", effort: "High" },
  { id: "hierarchy", guideId: "hierarchy", area: "portfolio", compareArea: "portal", audience: "acquirer", authnet: "Reseller > Merchant (2 levels)", vas: "Multi-level organization hierarchy (portfolio, account, merchant)", notes: "Decide which level owns users, keys and reporting.", effort: "Medium" },
  { id: "portfolio-reports", guideId: "acq-reporting", area: "portfolio", compareArea: "portal", audience: "acquirer", authnet: "Reseller residual / activity reports", vas: "Portfolio-level reporting across child merchants", notes: "Validate aggregate totals against processor statements.", effort: "Medium" },
  { id: "delegated", guideId: "hierarchy", area: "portfolio", compareArea: "portal", audience: "acquirer", authnet: "Reseller user logins", vas: "Partner roles with delegated merchant access", notes: "Separate partner support roles from merchant admin roles.", effort: "Low" },
  { id: "meta-keys", guideId: "keys-model", area: "portfolio", compareArea: "api", audience: "acquirer", authnet: "Per-merchant API Login ID & Transaction Key", vas: "Portfolio (meta) keys or per-merchant REST keys", notes: "Meta keys let a partner transact on behalf of child merchants.", effort: "Medium" },
  { id: "solution-access", guideId: "acq-solutions", area: "portfolio", compareArea: "api", audience: "acquirer", authnet: "Merchant credentials shared with a software vendor", vas: "Technology partner Solution ID authorized per transacting merchant", notes: "Obtain the Solution ID from the technology partner, associate it during boarding or through PICS for an existing merchant, and audit or change access by tenantConfigurationId.", effort: "High" },
  // Tech integrator (ISVs, platforms, carts)
  { id: "int-creds", guideId: "int-credentials", area: "integration", compareArea: "api", audience: "integrator", authnet: "Each merchant's API Login ID + Transaction Key stored in your platform", vas: "Technology partner organization + Solution ID, with OAuth 2.0 for direct merchants or a partner solution key for reseller portfolios", notes: "Register under Partner Management > Solutions; create separate test and production credentials and confirm availability with your partnership contact.", effort: "High" },
  { id: "int-solution-id", guideId: "int-credentials", area: "integration", compareArea: "api", audience: "integrator", authnet: "Solution ID (partner identification on transactions)", vas: "clientReferenceInformation.partner.solutionId on every payment API request", notes: "Register the Solution separately in test and production; v-c-merchant-id identifies the transacting merchant, not your partner organization.", effort: "Medium" },
  { id: "int-multi", guideId: "int-payments", area: "integration", compareArea: "api", audience: "integrator", authnet: "One createTransactionRequest per merchant using that merchant's keys", vas: "REST Payments API calls signed for the merchant they belong to", notes: "Map sale, authorize, capture, refund and void; store request IDs per merchant and make retries and webhooks idempotent.", effort: "High" },
  { id: "int-checkout", guideId: "int-checkout", area: "hosted", compareArea: "hosted", audience: "integrator", authnet: "Accept Hosted, Accept UI, Accept.js, SIM or DPM embedded in your software", vas: "Unified Checkout v1: POST /uc/v1/sessions + VAS.UnifiedCheckout(sessionJWT)", notes: "Configure each merchant, load clientLibrary and integrity from the session, and verify the encrypted result webhook.", effort: "High" },
  { id: "int-paylink", guideId: "int-paylink", area: "hosted", compareArea: "api", audience: "integrator", authnet: "Simple Checkout buttons and merchant payment links created by your platform", vas: "Pay by Link API (POST /ipl/v2/payment-links)", notes: "Create fixed-price or customer-set-price links per merchant with your Solution ID; store and reconcile the returned hosted URL.", effort: "Medium" },
  { id: "int-plugin", guideId: "int-plugin", area: "integration", compareArea: "isv", audience: "integrator", authnet: "Authorize.net plugin or gateway module in your cart/platform", vas: "Updated Visa Acceptance plugin or gateway module release", notes: "Version the configuration and data changes, support both providers during rollout, and retain per-merchant activation and rollback.", effort: "Medium" },
  { id: "int-onboard", guideId: "int-onboarding", area: "onboarding", compareArea: "api", audience: "integrator", authnet: "Merchants paste their Authorize.net keys into your settings page", vas: "Guided referral, OAuth consent or reseller Solution association", notes: "Track application, authorization, product enablement and testing separately; who boards the merchant depends on your acquiring/reseller partner.", effort: "High" },
  { id: "int-webhooks", guideId: "int-webhooks", area: "onboarding", compareArea: "api", audience: "integrator", authnet: "Silent Post / webhooks configured per merchant", vas: "Signed, merchant-scoped webhook subscriptions with MLE where required", notes: "Use organizationId for routing and webhookId for deduplication; Unified Checkout result events use unifiedCheckout and uc.orders.transactionresults.", effort: "High" },
  { id: "int-reporting", guideId: "int-reporting", area: "api", compareArea: "api", audience: "integrator", authnet: "getTransactionList, getTransactionDetails and getSettledBatchList jobs", vas: "Transaction Search API + asynchronous Reporting API subscriptions and downloads", notes: "Scope every query and report to the authorized merchant; reconcile old and new totals through a complete settlement cycle.", effort: "Medium" },
  // Hosted
  // Accept Suite: the four Authorize.net options, each with its own row.
  { id: "accept-hosted", guideId: "unified-checkout", area: "hosted", compareArea: "hosted", audience: "merchant", authnet: "Accept Hosted: full payment form hosted by Authorize.net, shown by redirect, iframe or lightbox (getHostedPaymentPageRequest form token)", vas: "Unified Checkout (POST /uc/v1/sessions, then the checkout shown on your page)", notes: "The session (capture context) replaces the form token. Rebuild return and receipt pages around the result your server verifies; wallets such as Apple Pay and Google Pay come with it.", effort: "Medium" },
  { id: "accept-ui", guideId: "accept-ui", area: "hosted", compareArea: "hosted", audience: "merchant", authnet: "Accept UI: Authorize.net's pop-up card form on your page (AcceptUI button), returning a one-time payment nonce (opaqueData)", vas: "Unified Checkout card entry on your page, returning a transient token", notes: "Closest like-for-like swap: a hosted card form opened from a button. Replace the AcceptUI button and response handler, then pay with the transient token from your server.", effort: "Medium" },
  { id: "acceptjs", guideId: "accept-js", area: "hosted", compareArea: "hosted", audience: "merchant", authnet: "Accept.js: your own payment form, with the card sent from the browser to Authorize.net for a one-time payment nonce (opaqueData)", vas: "Unified Checkout (POST /uc/v1/sessions)", notes: "Replace the old form and token handling with a Unified Checkout session and a server-verified result. Consider Flex Microform only if a review of your code shows a specific requirement Unified Checkout cannot meet; a layout preference alone is not enough.", effort: "Medium" },
  { id: "accept-customer", guideId: "accept-customer", area: "hosted", compareArea: "hosted", audience: "merchant", authnet: "Accept Customer: hosted forms where customers add, edit and manage saved cards and shipping addresses in Customer Information Manager (getHostedProfilePageRequest)", vas: "Your customer-management page + Token Management Service API; optional Unified Checkout for card collection", notes: "Existing Customer Information Manager profiles require a manual per-merchant move. Build profile-management operations on the Token Management Service API. Unified Checkout can collect a card but is not a complete replacement for the hosted profile-management forms.", effort: "High" },
  { id: "sim", guideId: "sim-replace", area: "hosted", compareArea: "hosted", audience: "merchant", authnet: "SIM / Hosted Payment Form (legacy)", vas: "Unified Checkout (POST /uc/v1/sessions)", notes: "Replace the old form and token handling with a Unified Checkout session and a server-verified result. Consider Flex Microform only if a review of your code shows a specific requirement Unified Checkout cannot meet; a layout preference alone is not enough.", effort: "Medium" },
  { id: "dpm", guideId: "dpm-replace", area: "hosted", compareArea: "hosted", audience: "merchant", authnet: "DPM / Direct Post Method (legacy)", vas: "Unified Checkout (POST /uc/v1/sessions)", notes: "Replace the old form and token handling with a Unified Checkout session and a server-verified result. Consider Flex Microform only if a review of your code shows a specific requirement Unified Checkout cannot meet; a layout preference alone is not enough.", effort: "Medium" },
  { id: "invoicing", guideId: "invoicing-setup", area: "hosted", compareArea: "portal", audience: "merchant", authnet: "Create, send and manage invoices in the Merchant Interface", vas: "Create, send and manage invoices in the Visa Acceptance for SMB Portal", notes: "On by default in every new account; the work is moving open invoices. Recreate templates, branding and reminder schedule.", effort: "Low" },
  { id: "paylink", guideId: "pay-by-link", area: "hosted", compareArea: "portal", audience: "merchant", authnet: "Create and share payment links from invoices or hosted forms", vas: "Create and share Pay by Link links, buttons and QR codes in the portal", notes: "On by default in every new account; the work is replacing live links, buttons and QR codes. No code needed: create fixed or variable amount links in the Visa Acceptance for SMB Portal, then share them as a URL (site, email, text or chat), a QR code (counter, flyer, invoice) or a button on your site.", effort: "Low" },
  { id: "simple-checkout", guideId: "replace-button", area: "hosted", compareArea: "hosted", audience: "merchant", authnet: "Authorize.net Payment Button / Simple Checkout", vas: "Pay by Link", notes: "Replace each Simple Checkout item with Pay by Link, shared as an HTML site button, a link in emails or messages, or a QR code. Replace every old destination and check the new payment.", effort: "Low" },
  { id: "relay", guideId: "webhooks", area: "hosted", compareArea: "hosted", audience: "merchant", authnet: "Relay Response (x_relay_url)", vas: "Unified Checkout and Webhooks", notes: "Relay Response moves to Unified Checkout for checkout, and to Webhooks when fulfillment cannot depend on the browser return. Flex only when a review of the code shows Unified Checkout cannot do the job.", effort: "Medium" },
  { id: "cart-shopify", guideId: "cart-shopify", area: "hosted", compareArea: "isv", audience: "merchant", authnet: "Shopify: Authorize.net as a third-party payment provider", vas: "Visa Acceptance for SMB app for Shopify", notes: "Use the current SMB marketplace listing below. Check this app’s environment setup and supported order actions rather than carrying over assumptions from the earlier Cybersource app.", effort: "Medium" },
  { id: "cart-woocommerce", guideId: "cart-woocommerce", area: "hosted", compareArea: "isv", audience: "merchant", authnet: "WooCommerce Authorize.net gateway plugin", vas: "Visa Acceptance Solutions (SMB) plugin for WooCommerce", notes: "Install the official WordPress SMB plugin and configure WooCommerce > Settings > Payments > Visa Acceptance Solutions (SMB). Prepare separate test and production credentials and the response encryption certificate.", effort: "Medium" },
  { id: "cart-opencart", guideId: "cart-opencart", area: "hosted", compareArea: "isv", audience: "merchant", authnet: "OpenCart Authorize.net (AIM/SIM) payment extension", vas: "Visa Acceptance Solutions (SMB) Payments Extension for OpenCart", notes: "An SMB replacement extension is listed. Use its current documentation; the earlier two-module walkthrough is not confirmed for this package.", effort: "Medium" },
  { id: "cart-adobe-commerce", guideId: "cart-adobe-commerce", area: "hosted", compareArea: "isv", audience: "merchant", authnet: "Adobe Commerce (Magento) Authorize.net module", vas: "Visa Acceptance Solutions for SMB extension for Adobe Commerce", notes: "Use the SMB marketplace extension. Confirm its Composer package and settings; the earlier module-payment walkthrough is not confirmed for this package.", effort: "High" },
  { id: "cart-salesforce", guideId: "cart-salesforce", area: "hosted", compareArea: "isv", audience: "merchant", authnet: "Salesforce Commerce Cloud Authorize.net cartridge or adapter", vas: "Cybersource cartridge for Salesforce B2C Commerce (int_cybs_sfra, int_cybs_sfra_base and bm_cybs_sfra)", notes: "Build and upload the cartridges, set each site's cartridge path, import metadata, and configure Core, services, payment processors, Response MLE and webhooks in Business Manager.", effort: "High" },
  { id: "arb-portal", guideId: "recurring-move", area: "portal", compareArea: "portal", audience: "merchant", authnet: "Merchant Interface > Automated Recurring Billing (ARB) subscriptions created by hand", vas: "Visa Acceptance for SMB Portal > Recurring Billing (plans and subscriptions)", notes: "On by default in every new account. Existing Customer Information Manager (CIM) profiles and Automated Recurring Billing (ARB) subscriptions require a manual per-merchant move; they do not transfer automatically. Confirm the supported move with the merchant and providers, keep new identifiers separate and check the next billing dates. This guide does not provide export steps.", effort: "High" },
  { id: "cim-portal", guideId: "stored-data-plan", area: "portal", compareArea: "portal", audience: "merchant", authnet: "Merchant Interface > Customer Information Manager (saved customers and cards)", vas: "Visa Acceptance for SMB Portal > Customers (Token Management Service)", notes: "On by default in every new account. Existing Customer Information Manager (CIM) profiles and Automated Recurring Billing (ARB) subscriptions require a manual per-merchant move; they do not transfer automatically. Confirm the supported move with the merchant and providers, keep new identifiers separate and check the next billing dates. This guide does not provide export steps.", effort: "High" },
  // API
  { id: "invoicing-api", guideId: "invoicing-setup", area: "api", compareArea: "api", audience: "merchant", authnet: "No direct invoicing API equivalent; invoices are managed in the Merchant Interface", vas: "Invoicing API (POST /invoicing/v2/invoices): create, send, retrieve, update and cancel invoices", notes: "A new automation option, not a translation of an Authorize.net invoicing request. Invoicing is on by default; use server-side authentication, recreate outstanding balances and store the new invoice identifiers and payment links. Send an invoice with POST /invoicing/v2/invoices/{id}/delivery; cancel it with POST /invoicing/v2/invoices/{id}/cancelation.", effort: "Medium" },
  { id: "paylink-api", guideId: "pay-by-link", area: "api", compareArea: "api", audience: "merchant", authnet: "No direct Pay by Link API equivalent; Simple Checkout buttons and shared payment forms are not link-management API calls", vas: "Pay by Link API (POST /ipl/v2/payment-links): create, retrieve and update payment links", notes: "A new automation option alongside the portal. Pay by Link is on by default; create replacement links from your server, store the returned identifiers and payment links, and replace old buttons, emails and QR codes. Use PATCH /ipl/v2/payment-links/{id} to update or deactivate a link; do not reuse Authorize.net identifiers.", effort: "Medium" },
  { id: "aim", guideId: "rest-payment", area: "api", compareArea: "api", audience: "merchant", authnet: "Advanced Integration Method (AIM) — server-side name-value posts (x_ fields)", vas: "REST Payments API (POST /pts/v2/payments)", notes: "The x_ name-value posts have no Visa Acceptance equivalent: rewrite as a REST payment call.", effort: "High" },
  { id: "xml-json", guideId: "rest-payment", area: "api", compareArea: "api", audience: "merchant", authnet: "Authorize.net API (XML/JSON createTransactionRequest)", vas: "REST Payments API (POST /pts/v2/payments)", notes: "The move needs new request shapes, status codes and decline reasons.", effort: "High" },
  { id: "soap-payments", guideId: "rest-payment", area: "api", compareArea: "api", audience: "merchant", authnet: "Simple Object Access Protocol (SOAP) payment calls", vas: "REST Payments API (POST /pts/v2/payments)", notes: "Replace the SOAP envelope with the direct REST JSON request and JWT authentication. Do not reroute direct payment calls through hosted checkout.", effort: "High" },
  { id: "auth", guideId: "sandbox-keys", area: "api", compareArea: "api", audience: "merchant", authnet: "API Login ID + Transaction Key", vas: "JSON Web Token (JWT) authentication", notes: "Use the official server-side software development kit in JWT mode. Keep separate Production and Sandbox credentials. If a required value is not shown, ask your provider to confirm it; never guess.", effort: "Medium" },
  { id: "arb-api", guideId: "arb-api", area: "api", compareArea: "api", audience: "merchant", authnet: "Automated Recurring Billing API: create, update and cancel subscriptions with XML, JSON or SOAP (ARBCreateSubscriptionRequest, ARBUpdateSubscriptionRequest, ARBCancelSubscriptionRequest)", vas: "Recurring Billing API (POST /rbs/v1/plans, /rbs/v1/subscriptions)", notes: "On by default in every new account. Existing Customer Information Manager (CIM) profiles and Automated Recurring Billing (ARB) subscriptions require a manual per-merchant move; they do not transfer automatically. Confirm the supported move with the merchant and providers, keep new identifiers separate and check the next billing dates. This guide does not provide export steps.", effort: "High" },
  { id: "cim", guideId: "cim-tokens", area: "api", compareArea: "api", audience: "merchant", authnet: "Customer Information Manager API: create, update and delete customer and payment profiles with XML, JSON or SOAP", vas: "Token Management Service (TMS): customers, payment instruments", notes: "On by default in every new account. Existing Customer Information Manager (CIM) profiles and Automated Recurring Billing (ARB) subscriptions require a manual per-merchant move; they do not transfer automatically. Confirm the supported move with the merchant and providers, keep new identifiers separate and check the next billing dates. This guide does not provide export steps.", effort: "High" },
  { id: "webhooks", guideId: "webhooks", area: "api", compareArea: "api", audience: "merchant", authnet: "Webhooks / Silent Post", vas: "Webhooks (Notification subscriptions)", notes: "Re-subscribe events and verify the new signature scheme.", effort: "Medium" },
  { id: "reporting-api", guideId: "reporting-api", area: "api", compareArea: "api", audience: "merchant", authnet: "Transaction Reporting API: getTransactionDetails, getTransactionList, getUnsettledTransactionList, getTransactionListForCustomer, getSettledBatchList and getBatchStatistics", vas: "Transaction Search API (POST /tss/v2/searches, GET /tss/v2/transactions/{id}) and Reporting API (GET /reporting/v3/payment-batch-summaries, report downloads and subscriptions)", notes: "Only the single-transaction lookup replaces directly. Lists move from batch identifiers to searches by time range, order reference or customer, and batch totals come from summaries or downloaded reports. Old history stays in Authorize.net.", effort: "Medium" },
]);

export const guides: Record<string, AreaGuide> = expandAreaGuides({
  portal: {
    id: "portal",
    title: "Visa Acceptance for SMB Portal",
    summary: "Move day-to-day operations from the Authorize.net Merchant Interface to the Visa Acceptance for SMB Portal.",
    audience: "Operations, finance and support teams",
    checklist: [
      { id: "p1", label: "Get Visa Acceptance for SMB Portal sandbox and production accounts" },
      { id: "p2", label: "Recreate users and roles with least privilege; enable MFA" },
      { id: "p3", label: "Configure Virtual Terminal fields, AVS/CVV and receipts" },
      { id: "p4", label: "Rebuild scheduled reports and reconciliation exports" },
      { id: "p5", label: "Translate fraud filters into Decision Manager rules" },
      { id: "p6", label: "Train staff on search, refunds and voids in the Visa Acceptance for SMB Portal" },
      { id: "p7", label: "Keep Authorize.net access read-only for historical lookups" },
    ],
    gotchas: [
      "Transaction IDs differ: keep a mapping for refunds of pre-cutover sales.",
      "Batch close times may differ, which shifts settlement reports.",
      "Refunds of old transactions must still run in Authorize.net.",
    ],
  },
  portfolio: {
    id: "portfolio",
    title: "Partner & portfolio management",
    summary: "Guidance for ISOs, resellers and platforms that board and manage many merchants.",
    audience: "Partners, ISOs, ISVs and portfolio managers",
    checklist: [
      { id: "f1", label: "Agree the partner hierarchy: portfolio, accounts, merchants and MIDs" },
      { id: "f2", label: "Get partner sandbox access and Merchant Boarding API credentials" },
      { id: "f3", label: "Build boarding templates for each merchant type you sell" },
      { id: "f4", label: "Automate onboarding with the Merchant Boarding API and status checks" },
      { id: "f5", label: "Decide key model: portfolio (meta) keys vs per-merchant keys" },
      { id: "f6", label: "Define partner support roles and delegated merchant access" },
      { id: "f7", label: "Pilot with a small group of merchants before batch re-boarding" },
      { id: "f8", label: "Reconcile portfolio reports against processor and residual statements" },
    ],
    gotchas: [
      "Each merchant needs fresh underwriting or a supported move path: plan lead time.",
      "Stored cards and subscriptions move per merchant; schedule cutover waves.",
      "Meta keys are powerful: limit them to server-side systems and rotate them.",
      "Merchants keep their Authorize.net login for history until you close accounts.",
    ],
    code: [
      {
        title: "Boarding a merchant",
        authnet: `// Authorize.net: no public boarding API for most resellers.
// Merchants are boarded via the Reseller Interface
// or a paper/online merchant application.`,
        vas: `POST /boarding/v1/registrations
{
  "organizationInformation": {
    "parentOrganizationId": "partner_portfolio",
    "type": "MERCHANT",
    "businessInformation": { "name": "Corner Cafe", "doingBusinessAs": "Corner Cafe" }
  },
  "productInformation": {
    "selectedProducts": { "payments": { "cardProcessing": {} } }
  }
}`,
      },
    ],
  },
  integration: {
    id: "integration",
    title: "Platform integration",
    summary: "Rebuild the payments inside your software on Visa Acceptance REST APIs, credentials and plugins.",
    audience: "ISVs, platforms, carts and their developers",
    checklist: [
      { id: "i1", label: "List every Authorize.net call your platform makes, including plugins and older modules" },
      { id: "i2", label: "Register a test Solution and choose OAuth 2.0 or a partner solution key with your partnership contact" },
      { id: "i3", label: "Create separate test and production credentials; store them server-side" },
      { id: "i4", label: "Rebuild payment, refund and void calls with the Solution ID and correct transacting MID" },
      { id: "i5", label: "Replace Accept.js with Unified Checkout sessions and browser SDK" },
      { id: "i6", label: "Release a new plugin or module version that supports both providers during rollout" },
      { id: "i7", label: "Pilot with a few merchants before general release" },
    ],
    gotchas: [
      "Every request must carry the right transacting MID: a routing bug charges the wrong business.",
      "Test and production Solution IDs and credentials are separate; production requires solution validation and approval.",
      "Response codes and decline reasons differ: update retry, decline messaging and error handling.",
      "Keep credentials server-side only; never ship them in a plugin's browser code.",
    ],
  },
  onboarding: {
    id: "onboarding",
    title: "Merchant onboarding in your product",
    summary: "Move your merchants from pasting Authorize.net keys to a guided Visa Acceptance onboarding inside your product.",
    audience: "Product, onboarding and support teams at integrators",
    checklist: [
      { id: "o1", label: "Agree with your acquiring partner who boards and underwrites merchants" },
      { id: "o2", label: "Design the in-product flow: referral, OAuth consent or reseller Solution association" },
      { id: "o3", label: "Subscribe and verify signed webhooks per merchant; configure MLE where required" },
      { id: "o4", label: "Write merchant communications: what changes, when and what they must do" },
      { id: "o5", label: "Plan saved card and subscription moves per merchant" },
      { id: "o6", label: "Roll out in waves and track which merchants have switched" },
    ],
    gotchas: [
      "Merchants still on Authorize.net need the old path until they switch: support both.",
      "Existing CIM profiles and ARB subscriptions require a manual per-merchant move; confirm each merchant’s readiness.",
      "Support volume spikes at each wave: brief support before sending emails.",
    ],
  },
  hosted: {
    id: "hosted",
    title: "Hosted solutions",
    summary: "Replace the Accept Suite (Accept Hosted, Accept UI, Accept.js and Accept Customer), older forms and invoicing with Unified Checkout, Pay by Link and Invoicing; use the Token Management Service API for customer-management pages.",
    audience: "Merchants with little or no development team",
    checklist: [
      { id: "h0", label: "List which Accept Suite options you use: Accept Hosted, Accept UI, Accept.js and Accept Customer" },
      { id: "h1", label: "Use Unified Checkout for Accept.js, Accept UI, Accept Hosted, SIM and DPM; Pay by Link for Simple Checkout" },
      { id: "h2", label: "Enable payment methods and wallets (Apple Pay, Google Pay, Click to Pay)" },
      { id: "h3", label: "Brand the checkout, invoices and receipts" },
      { id: "h4", label: "Confirm a manual per-merchant move for existing CIM profiles and ARB subscriptions" },
      { id: "h5", label: "Test end-to-end in sandbox, including declines and 3-D Secure" },
      { id: "h7", label: "Choose how each link is shared: HTML button code on your site, a plain link in emails or messages, or a QR code" },
      { id: "h8", label: "Replace old Authorize.net payment buttons and links everywhere they appear: site, email templates, printed QR codes" },
      { id: "h9", label: "Recreate open Authorize.net invoices in Visa Acceptance, then cancel the originals" },
      { id: "h10", label: "Recreate Simple Checkout buttons and payment links as Pay by Link, then turn off the old ones" },
      { id: "h6", label: "Switch links and buttons on your site; retire old hosted forms" },
    ],
    gotchas: [
      "Existing CIM profiles and ARB subscriptions require a manual per-merchant move; check billing dates before new subscriptions start.",
      "Unified Checkout still needs a small server call to create a capture context.",
      "Accept Customer needs a customer-management page backed by the Token Management Service API; Unified Checkout is optional for card collection.",
      "Flex Microform is an exception only when reviewed code shows Unified Checkout cannot meet a requirement.",
      "Accept.js and Accept UI payment nonces (opaqueData) cannot be sent to Visa Acceptance: each page needs the new transient token flow.",
      "Pay by Link and payment buttons need no development: HTML button code, a shareable link or a QR code all work.",
      "Printed QR codes and saved email templates still point to Authorize.net until you reprint or edit them.",
      "Old invoice links stop working once Authorize.net is closed: recreate each open invoice in Visa Acceptance, then cancel the Authorize.net one.",
      "Recreate each Simple Checkout button or payment link as a Pay by Link before turning the old one off.",
    ],
  },
  api: {
    id: "api",
    title: "APIs & webhooks",
    summary: "Move integrations from the Authorize.net API, Accept.js and Silent Post to the Visa Acceptance REST API and webhooks.",
    audience: "Developers and integration partners",
    checklist: [
      { id: "a0", label: "List every Authorize.net method still in code, including Advanced Integration Method (AIM) and SOAP" },
      { id: "a1", label: "Create separate Production and Sandbox credentials for JWT authentication" },
      { id: "a2", label: "Adopt an official SDK for request signing" },
      { id: "a3", label: "Replace Accept.js and Accept UI with Unified Checkout (see the Accept Suite rows under Hosted solutions)" },
      { id: "a4", label: "Map createTransactionRequest types to Payments API calls" },
      { id: "a5", label: "Confirm the manual per-merchant move for existing CIM profiles and ARB subscriptions" },
      { id: "a6", label: "Subscribe to webhooks and verify signatures server-side" },
      { id: "a7", label: "Rehearse in Sandbox, then move direct REST payments to Production and reconcile" },
    ],
    gotchas: [
      "Response codes and decline reasons differ: update retry, decline messaging and error handling.",
      "Idempotency: send a unique client reference to avoid duplicate charges.",
      "Never expose keys or sign requests in browser code.",
      "If an account value or setting is not shown, ask the merchant or provider to confirm it; do not guess.",
    ],
    code: [
      {
        title: "Charge a card",
        authnet: `POST https://api.authorize.net/xml/v1/request.api
{
  "createTransactionRequest": {
    "merchantAuthentication": { "name": "API_LOGIN_ID", "transactionKey": "..." },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "25.00",
      "payment": { "opaqueData": { "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT", "dataValue": "..." } }
    }
  }
}`,
        vas: `POST https://api.cybersource.com/pts/v2/payments
// Authenticate with Authorization: Bearer SIGNED_JWT
{
  "clientReferenceInformation": { "code": "order-1001" },
  "processingInformation": { "capture": true },
  "tokenInformation": { "transientTokenJwt": "..." },
  "orderInformation": { "amountDetails": { "totalAmount": "25.00", "currency": "USD" } }
}`,
      },
      {
        title: "Webhook events",
        authnet: `net.authorize.payment.authcapture.created
net.authorize.payment.refund.created
net.authorize.customer.subscription.created`,
        vas: `payments.payments.accept
payments.refunds.accept
recurringBilling.subscriptions.create`,
      },
    ],
  },
});

const DOCS_HUB = "https://docs.visaacceptance.com/smb/experience/";

export const resources: Resource[] = expandResources([
  // Shared by both audiences
  { title: "Developer center / technical docs", url: DOCS_HUB, desc: "Visa Acceptance documentation hub: guides, APIs and tooling.", audience: "both" },
  { title: "API reference", url: DOCS_HUB, desc: "Reference material lives in the documentation hub.", audience: "both" },
  { title: "Sandbox sign-up", desc: "To be determined — test account and key process not yet confirmed.", audience: "both" },
  { title: "GitHub & SDKs", desc: "To be determined — official SDK and repository locations not yet confirmed.", audience: "both" },
  // Merchant
  { title: "Flex Microform API reference", url: apiReferenceLinks.flexMicroform, desc: "Exception reference only: use Flex Microform when reviewed code demonstrates a requirement Unified Checkout cannot meet.", audience: "both" },
  { title: "Unified Checkout API reference", url: apiReferenceLinks.unifiedCheckout, desc: "Official request and response reference for hosted checkout integration.", audience: "both" },
  { title: "Visa Acceptance for SMB Portal guide (virtual terminal, search, reports, users)", url: DOCS_HUB, desc: "Day-to-day operation guides for the merchant portal.", audience: "merchant" },
  { title: "Hosted payment setup (Unified Checkout, Pay by Link, Invoicing)", url: DOCS_HUB, desc: "Start in the documentation hub: payment guides sit under payments.", audience: "merchant" },
  { title: "Pay by Link", url: smbHelp.payByLink, desc: "Create, share and deactivate payment links.", audience: "merchant" },
  { title: "Subscriptions (replaces Automated Recurring Billing)", url: smbHelp.subscriptions, desc: "Create and manage recurring payments.", audience: "merchant" },
  { title: "Invoicing", url: smbHelp.invoices, desc: "Create, send and cancel invoices.", audience: "merchant" },
  { title: "Saved customers (replaces Customer Information Manager)", url: smbHelp.customers, desc: "Customer profiles and saved payment methods.", audience: "merchant" },
  { title: "Account billing", url: smbHelp.accountBilling, desc: "Your Visa Acceptance account billing and statements.", audience: "merchant" },
  { title: "Invoicing API reference", url: apiReferenceLinks.invoicing, desc: "Create, send, update and cancel invoices from your own software.", audience: "merchant" },
  { title: "Pay by Link API reference", url: apiReferenceLinks.payByLink, desc: "Create, list and update payment links from your own software.", audience: "merchant" },
  { title: "Reporting API reference", url: apiReferenceLinks.reporting, desc: "Report subscriptions, downloads and settlement summaries.", audience: "merchant" },
  { title: "Transaction Search API reference", url: apiReferenceLinks.transactionSearch, desc: "Search transactions and look up one transaction.", audience: "merchant" },
  { title: "User and administrator management", url: smbHelp.userManagement, desc: "Add users, assign roles and manage administrators.", audience: "merchant" },
  // Partner / Portfolio
  { title: "Visa Acceptance for SMB Portal (partner access)", desc: "To be determined — partner portal enrolment and role setup not yet confirmed.", audience: "acquirer" },
  { title: "Merchant Boarding API", url: DOCS_HUB, desc: "Boarding and acquirer onboarding material sits in the documentation hub; a dedicated boarding reference is still to be confirmed.", audience: "acquirer" },
  { title: "Portfolio reporting & aggregation", desc: "To be determined — portfolio-level report locations not yet confirmed.", audience: "acquirer" },
  { title: "Partner integration support", desc: "To be determined — partner contact and escalation path not yet confirmed.", audience: "acquirer" },
  // Tech integrator
  { title: "Partner sandbox and REST credentials", desc: "To be determined — integrator sandbox and credential process not yet confirmed.", audience: "integrator" },
  { title: "REST API and Unified Checkout integration docs", url: DOCS_HUB, desc: "Payments, tokens and webhooks reference in the documentation hub.", audience: "integrator" },
  { title: "Plugin and platform partner program", desc: "To be determined — technology partner program details not yet confirmed.", audience: "integrator" },
]);

export function resourcesFor(audience: Audience): Resource[] {
  return resources.filter((r) => r.audience === audience || r.audience === "both");
}

/** Mapping rows for a track: merchants see their own rows; each partner type sees its own rows first, then the rows their merchants move. */
export function mappingsFor(track: Audience): Mapping[] {
  if (track === "merchant") return mappings.filter((m) => m.audience === "merchant");
  return [...mappings.filter((m) => m.audience === track), ...mappings.filter((m) => m.audience === "merchant")];
}

/** Shopping carts and ISV platforms with their own move guide (merchant path only); "other" is the general path. */
export const carts: Cart[] = expandCarts([
  { id: "shopify", name: "Shopify", desc: "Use the Visa Acceptance for SMB payment app listing and confirm the connection settings for each store.", guideId: "cart-shopify" },
  { id: "woocommerce", name: "WooCommerce", desc: "Install the official Visa Acceptance Solutions (SMB) WordPress plugin and configure WooCommerce payment settings.", guideId: "cart-woocommerce" },
  { id: "opencart", name: "OpenCart", desc: "Use the SMB Payments Extension listing; check its current instructions before following earlier module steps.", guideId: "cart-opencart" },
  { id: "adobe-commerce", name: "Adobe Commerce (Magento)", desc: "Use the Visa Acceptance Solutions for SMB marketplace extension; confirm package-specific deployment steps.", guideId: "cart-adobe-commerce" },
  { id: "salesforce", name: "Salesforce Commerce Cloud", desc: "Deploy int_cybs_sfra, int_cybs_sfra_base and bm_cybs_sfra, then configure each site.", guideId: "cart-salesforce" },
  { id: "other", name: "Other cart or platform", desc: "Check for a Visa Acceptance plugin, ask your provider, or use Pay by Link or Unified Checkout.", guideId: "cart-other" },
]);
export const cartById = (id: string): Cart | undefined => carts.find((c) => c.id === id);
