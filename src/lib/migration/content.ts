import type { AreaGuide, Mapping, Resource, ResourceAudience } from "./types";

export const mappings: Mapping[] = [
  // Portal
  { id: "vt", area: "portal", audience: "merchant", authnet: "Merchant Interface > Virtual Terminal", vas: "Visa Acceptance for SMB Portal > Virtual Terminal", notes: "Configure default fields, AVS/CVV rules and receipt settings before go-live.", effort: "Low" },
  { id: "search", area: "portal", audience: "merchant", authnet: "Transaction Search / Unsettled Transactions", vas: "Visa Acceptance for SMB Portal > Transaction Management > Search", notes: "Search by request ID instead of Trans ID; old history stays in Authorize.net.", effort: "Low" },
  { id: "reports", area: "portal", audience: "merchant", authnet: "Reports (Settlement, Statistics, Batch)", vas: "Visa Acceptance for SMB Portal > Reports (Payment Batch Detail, Transaction Request, Conversion)", notes: "Rebuild scheduled reports; map batch IDs for reconciliation.", effort: "Medium" },
  { id: "users", area: "portal", audience: "merchant", authnet: "User Administration (Account Owner, Admin, Roles)", vas: "Visa Acceptance for SMB Portal > Account Management > Users & Roles", notes: "Recreate roles with least-privilege permissions; enable MFA.", effort: "Low" },
  { id: "fraud", area: "portal", audience: "merchant", authnet: "Advanced Fraud Detection Suite (AFDS)", vas: "Decision Manager / Fraud Management Essentials", notes: "Translate filters into rules; run in passive mode first.", effort: "Medium" },
  // Portfolio
  { id: "reseller", area: "portfolio", audience: "partner", authnet: "Reseller Interface", vas: "Visa Acceptance for SMB Portal (partner access) (portfolio & merchant hierarchy)", notes: "Model partner org > merchant org > MIDs before boarding.", effort: "Medium" },
  { id: "boarding", area: "portfolio", audience: "partner", authnet: "Merchant application / manual boarding", vas: "Merchant Boarding API + boarding templates", notes: "Automate KYC payloads, processor setup and product enablement.", effort: "High" },
  { id: "hierarchy", area: "portfolio", audience: "partner", authnet: "Reseller > Merchant (2 levels)", vas: "Multi-level organization hierarchy (portfolio, account, merchant)", notes: "Decide which level owns users, keys and reporting.", effort: "Medium" },
  { id: "portfolio-reports", area: "portfolio", audience: "partner", authnet: "Reseller residual / activity reports", vas: "Portfolio-level reporting across child merchants", notes: "Validate aggregate totals against processor statements.", effort: "Medium" },
  { id: "delegated", area: "portfolio", audience: "partner", authnet: "Reseller user logins", vas: "Partner roles with delegated merchant access", notes: "Separate partner support roles from merchant admin roles.", effort: "Low" },
  { id: "meta-keys", area: "portfolio", audience: "partner", authnet: "Per-merchant API Login ID & Transaction Key", vas: "Portfolio (meta) keys or per-merchant REST keys", notes: "Meta keys let a partner transact on behalf of child merchants.", effort: "Medium" },
  // Hosted
  { id: "accept-hosted", area: "hosted", audience: "merchant", authnet: "Accept Hosted (hosted payment page)", vas: "Unified Checkout", notes: "Capture context replaces getHostedPaymentPageRequest; adds wallets.", effort: "Medium" },
  { id: "sim", area: "hosted", audience: "merchant", authnet: "SIM / Hosted Payment Form (legacy)", vas: "Unified Checkout or Secure Acceptance Hosted Checkout", notes: "Deprecated by Authorize.net and being phased out (MD5 hash removed): move first.", effort: "Medium" },
  { id: "dpm", area: "hosted", audience: "merchant", authnet: "DPM / Direct Post Method (legacy)", vas: "Unified Checkout or Microform", notes: "Deprecated alongside SIM: card fields must move to a hosted or tokenized field.", effort: "Medium" },
  { id: "invoicing", area: "hosted", audience: "merchant", authnet: "Invoicing (Merchant Interface)", vas: "Invoicing (Visa Acceptance for SMB Portal + Invoicing API)", notes: "Recreate templates, branding and reminder schedule.", effort: "Low" },
  { id: "paylink", area: "hosted", audience: "merchant", authnet: "Payment links via invoice/hosted form", vas: "Pay by Link", notes: "No code needed: create fixed or variable amount links in the Visa Acceptance for SMB Portal, then share them as a URL (site, email, text or chat), a QR code (counter, flyer, invoice) or a button on your site.", effort: "Low" },
  { id: "simple-checkout", area: "hosted", audience: "merchant", authnet: "Authorize.net Payment Button / Simple Checkout", vas: "Pay by Link button, or Unified Checkout for a full checkout", notes: "Pick by effort: paste HTML button code onto your site, use a link or QR code with no code at all, or move to Unified Checkout when you need a cart and wallets (needs a small server call).", effort: "Low" },
  { id: "arb-portal", area: "portal", audience: "merchant", authnet: "Merchant Interface > Recurring Billing (ARB subscriptions created by hand)", vas: "Visa Acceptance for SMB Portal > Recurring Billing (plans and subscriptions)", notes: "High risk: each ARB subscription is standalone, but Visa Acceptance groups them under plans. Group by amount and interval, then recreate on moved card tokens during a freeze window.", effort: "High" },
  { id: "cim-portal", area: "portal", audience: "merchant", authnet: "Merchant Interface > Customer Information Manager (saved customers and cards)", vas: "Visa Acceptance for SMB Portal > Customers (Token Management Service)", notes: "High risk: saved cards cannot be copied or re-keyed. They move only through a secure provider-to-provider export and import, which needs weeks of lead time.", effort: "High" },
  { id: "arb", area: "hosted", audience: "merchant", authnet: "Automated Recurring Billing (ARB)", vas: "Recurring Billing / Subscriptions (Plans + Subscriptions API)", notes: "Move schedules with token move; avoid double-charging at cutover.", effort: "High" },
  // API
  { id: "aim", area: "api", audience: "merchant", authnet: "Advance Integration Method (AIM) — server-side name-value posts (x_ fields)", vas: "REST Payments API (POST /pts/v2/payments)", notes: "Deprecated by Authorize.net and being phased out (no end-of-life date announced). The x_ name-value posts have no Visa Acceptance equivalent: rewrite as a REST payment call.", effort: "High" },
  { id: "xml-json", area: "api", audience: "merchant", authnet: "Authorize.net API (XML/JSON createTransactionRequest) — the supported replacement for AIM", vas: "REST Payments API (POST /pts/v2/payments)", notes: "Still supported today, but the move needs new request shapes, status codes and decline reasons.", effort: "High" },
  { id: "soap", area: "api", audience: "merchant", authnet: "SOAP API (ARB / CIM SOAP endpoints, deprecated)", vas: "REST Payments, Recurring Billing and Token Management APIs", notes: "Deprecated by Authorize.net: rewrite to REST rather than porting SOAP calls.", effort: "High" },
  { id: "auth", area: "api", audience: "merchant", authnet: "API Login ID + Transaction Key", vas: "HTTP Signature (shared secret) or JWT (P12 certificate)", notes: "Use official SDKs to sign requests; never sign in the browser.", effort: "Medium" },
  { id: "acceptjs", area: "api", audience: "merchant", authnet: "Accept.js / Accept UI (opaque data)", vas: "Microform Integration or Unified Checkout (transient token)", notes: "Keeps PCI SAQ-A scope; token is single-use.", effort: "Medium" },
  { id: "arb-api", area: "api", audience: "merchant", authnet: "ARB API (ARBCreateSubscriptionRequest, ARBUpdate/Cancel)", vas: "Recurring Billing API (POST /rbs/v1/plans, /rbs/v1/subscriptions)", notes: "High risk: rewrite create, update, cancel and status calls; ARB had no plans, so your code must create or pick a plan first. Trials, total occurrences and intervals map differently.", effort: "High" },
  { id: "cim", area: "api", audience: "merchant", authnet: "Customer Information Manager (CIM) profiles", vas: "Token Management Service (TMS): customers, payment instruments", notes: "Card data move via secure PAN export/import with both providers.", effort: "High" },
  { id: "webhooks", area: "api", audience: "merchant", authnet: "Webhooks / Silent Post", vas: "Webhooks (Notification subscriptions)", notes: "Re-subscribe events and verify the new signature scheme.", effort: "Medium" },
  { id: "reporting-api", area: "api", audience: "merchant", authnet: "Transaction Reporting API (getTransactionList)", vas: "Reporting & Transaction Search APIs", notes: "Switch reconciliation jobs to the new query model.", effort: "Medium" },
];

export const guides: Record<string, AreaGuide> = {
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
  hosted: {
    id: "hosted",
    title: "Hosted solutions",
    summary: "Replace Accept Hosted, legacy forms and invoicing with Unified Checkout, Pay by Link and Invoicing.",
    audience: "Merchants with little or no development team",
    checklist: [
      { id: "h1", label: "Pick the hosted product per checkout: Unified Checkout, Pay by Link or Invoicing" },
      { id: "h2", label: "Enable payment methods and wallets (Apple Pay, Google Pay, Click to Pay)" },
      { id: "h3", label: "Brand the checkout, invoices and receipts" },
      { id: "h4", label: "Move recurring schedules after token move" },
      { id: "h5", label: "Test end-to-end in sandbox, including declines and 3-D Secure" },
      { id: "h7", label: "Choose how each link is shared: HTML button code on your site, a plain link in emails or messages, or a QR code" },
      { id: "h8", label: "Replace old Authorize.net payment buttons and links everywhere they appear: site, email templates, printed QR codes" },
      { id: "h6", label: "Switch links and buttons on your site; retire old hosted forms" },
    ],
    gotchas: [
      "Recurring billing cutover: pause ARB before activating new subscriptions.",
      "Unified Checkout still needs a small server call to create a capture context.",
      "Pay by Link and payment buttons need no development: HTML button code, a shareable link or a QR code all work.",
      "Printed QR codes and saved email templates still point to Authorize.net until you reprint or edit them.",
      "Old invoice links stop working once Authorize.net is closed.",
    ],
  },
  api: {
    id: "api",
    title: "APIs & webhooks",
    summary: "Move integrations from the Authorize.net API, Accept.js and Silent Post to the Visa Acceptance REST API and webhooks.",
    audience: "Developers and integration partners",
    checklist: [
      { id: "a0", label: "List every Authorize.net method still in code, including Advance Integration Method (AIM) and SOAP" },
      { id: "a1", label: "Create sandbox REST keys (HTTP Signature or JWT)" },
      { id: "a2", label: "Adopt an official SDK for request signing" },
      { id: "a3", label: "Replace Accept.js with Microform or Unified Checkout" },
      { id: "a4", label: "Map createTransactionRequest types to Payments API calls" },
      { id: "a5", label: "Move CIM profiles to Token Management Service" },
      { id: "a6", label: "Subscribe to webhooks and verify signatures server-side" },
      { id: "a7", label: "Run parallel processing, then cut over with a rollback plan" },
    ],
    gotchas: [
      "AIM, SIM, DPM and SOAP are deprecated and being phased out with no announced end-of-life date: they still run but get no new features, so move them first.",
      "Response codes and decline reasons differ: update retry and messaging logic.",
      "Idempotency: send a unique client reference to avoid duplicate charges.",
      "Never expose keys or sign requests in browser code.",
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
// Signed with HTTP Signature or JWT headers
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
};

const DOCS_HUB = "https://docs.visaacceptance.com/smb/experience/";

export const resources: Resource[] = [
  // Shared by both audiences
  { title: "Developer center / technical docs", url: DOCS_HUB, desc: "Visa Acceptance documentation hub: guides, APIs and tooling.", audience: "both" },
  { title: "API reference", url: DOCS_HUB, desc: "Reference material lives in the documentation hub.", audience: "both" },
  { title: "Sandbox sign-up", desc: "To be determined — test account and key process not yet confirmed.", audience: "both" },
  { title: "GitHub & SDKs", desc: "To be determined — official SDK and repository locations not yet confirmed.", audience: "both" },
  // Merchant
  { title: "Visa Acceptance for SMB Portal guide (virtual terminal, search, reports, users)", url: DOCS_HUB, desc: "Day-to-day operation guides for the merchant portal.", audience: "merchant" },
  { title: "Hosted payment setup (Unified Checkout, Pay by Link, Invoicing)", url: DOCS_HUB, desc: "Start in the documentation hub: payment guides sit under payments.", audience: "merchant" },
  // Partner / Portfolio
  { title: "Visa Acceptance for SMB Portal (partner access) access", desc: "To be determined — partner portal enrolment and role setup not yet confirmed.", audience: "partner" },
  { title: "Merchant Boarding API", url: DOCS_HUB, desc: "Boarding and acquirer onboarding material sits in the documentation hub; a dedicated boarding reference is still to be confirmed.", audience: "partner" },
  { title: "Portfolio reporting & aggregation", desc: "To be determined — portfolio-level report locations not yet confirmed.", audience: "partner" },
  { title: "Partner integration support", desc: "To be determined — partner contact and escalation path not yet confirmed.", audience: "partner" },
];

export function resourcesFor(audience: Exclude<ResourceAudience, "both">): Resource[] {
  return resources.filter((r) => r.audience === audience || r.audience === "both");
}

/** Mapping rows for a track: merchants see their own rows; partners see portfolio rows plus the rows their merchants move. */
export function mappingsFor(track: "merchant" | "partner"): Mapping[] {
  return track === "merchant" ? mappings.filter((m) => m.audience === "merchant") : [...mappings].sort((a, b) => (a.audience === b.audience ? 0 : a.audience === "partner" ? -1 : 1));
}
