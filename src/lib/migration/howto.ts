// Step-by-step walkthroughs, drafted from public information. Portal menu paths
// and screen names still need confirmation by Visa Acceptance.
import type { GuideKind, HowToGuide } from "./types";

const P = "Visa Acceptance for SMB Portal";

export const kindLabel: Record<GuideKind, string> = { portal: "Portal (no code)", lowcode: "Low code", api: "API (developer)" };

export const howToGuides: HowToGuide[] = [
  // Merchant: portal
  {
    id: "users-roles", track: "merchant", kind: "portal", area: "portal", minutes: 20,
    title: "Set up users and roles, and turn on two-step sign-in",
    summary: `Recreate your Authorize.net users in the ${P} with only the access each person needs.`,
    prerequisites: [`Admin access to the ${P}`, "A list of current Authorize.net users and what they do"],
    steps: [
      { id: "s1", title: "List who needs access", body: "Export or note every Authorize.net user, their role and whether they still need access.", authnetNote: "Authorize.net used Account Owner, Account Administrator and custom roles." },
      { id: "s2", title: "Create roles", body: `In the ${P}, open account management and create roles such as Admin, Payments, Refunds and Reports only.` },
      { id: "s3", title: "Invite users", body: "Invite each person by email and assign one role. Avoid shared logins." },
      { id: "s4", title: "Turn on two-step sign-in", body: "Require two-step sign-in for every user, starting with admins." },
    ],
    verify: ["Each user can sign in and sees only the menus their role allows", "No shared or unused logins remain"],
    related: ["vt-basics", "reports-recon"],
  },
  {
    id: "vt-basics", track: "merchant", kind: "portal", area: "portal", minutes: 15,
    title: "Run a sale, refund and void in the Virtual Terminal",
    summary: "Take a phone or counter payment and correct mistakes, the way staff did in the Authorize.net Virtual Terminal.",
    prerequisites: ["A user with Payments and Refunds permission", "Sandbox access for practice"],
    steps: [
      { id: "s1", title: "Set default fields", body: "Choose which fields staff must fill in (invoice number, customer email) and turn on address and security-code checks." },
      { id: "s2", title: "Run a test sale", body: "Open the Virtual Terminal, enter a test card and amount, and submit. Note the request ID shown." , authnetNote: "Authorize.net showed a Transaction ID; Visa Acceptance uses a request ID instead." },
      { id: "s3", title: "Void before settlement", body: "Find the sale the same day and void it so it never settles." },
      { id: "s4", title: "Refund after settlement", body: "For a settled sale, open it and issue a full or partial refund." },
    ],
    verify: ["The sale, void and refund all appear in transaction search", "The customer receipt arrives"],
    related: ["reports-recon", "users-roles"],
  },
  {
    id: "reports-recon", track: "merchant", kind: "portal", area: "portal", minutes: 30,
    title: "Find a transaction and export reports for reconciliation",
    summary: "Search transactions and rebuild the settlement reports your finance team relies on.",
    prerequisites: ["A user with Reports permission", "Your current Authorize.net report list"],
    steps: [
      { id: "s1", title: "Search a transaction", body: "Use transaction search by date, amount, card last four or request ID." },
      { id: "s2", title: "Match your old reports", body: "For each Authorize.net report, pick the closest Visa Acceptance report (payment batch detail, transaction request)." },
      { id: "s3", title: "Schedule exports", body: "Subscribe to the reports you need daily and choose CSV for your accounting tool." },
      { id: "s4", title: "Reconcile one full cycle", body: "Compare report totals with your bank deposits for at least one settlement cycle." },
    ],
    verify: ["Report totals match bank deposits", "Finance receives the scheduled files"],
    related: ["vt-basics"],
  },
  {
    id: "fraud-rules", track: "merchant", kind: "portal", area: "portal", minutes: 45,
    title: "Rebuild fraud filters as rules, in watch-only mode first",
    summary: "Translate Advanced Fraud Detection Suite filters into Visa Acceptance fraud rules without blocking good customers.",
    prerequisites: ["A list of active Authorize.net fraud filters and their actions"],
    steps: [
      { id: "s1", title: "List current filters", body: "Note each filter, its threshold and whether it declines, holds or flags.", authnetNote: "Authorize.net filters included amount, velocity, IP and shipping-address checks." },
      { id: "s2", title: "Create matching rules", body: "Create a rule for each filter you still need." },
      { id: "s3", title: "Run in watch-only mode", body: "Let rules score orders without rejecting them for one to two weeks." },
      { id: "s4", title: "Turn on actions", body: "Review what would have been blocked, adjust, then switch rules to review or reject." },
    ],
    verify: ["Rules flag known fraud patterns in testing", "Good orders are not held"],
    related: ["users-roles"],
  },
  // Merchant: low code
  {
    id: "pay-by-link", track: "merchant", kind: "lowcode", area: "hosted", minutes: 10,
    title: "Create a Pay by Link and share it as a link, QR code or site button",
    summary: "Take payments with no development: one link you can email, text, print or put on your site.",
    prerequisites: [`Access to the ${P}`, "Pay by Link enabled on your account"],
    steps: [
      { id: "s1", title: "Create the link", body: "Choose a fixed amount (a product or deposit) or let the customer enter the amount." },
      { id: "s2", title: "Share as a link", body: "Copy the link into emails, texts or chat messages." },
      { id: "s3", title: "Share as a QR code", body: "Download the QR code for counters, flyers or printed invoices." },
      { id: "s4", title: "Add a button to your site", body: "Paste the button code into your website builder's HTML block.", snippet: `<a href="https://YOUR-PAY-BY-LINK-URL" class="pay-button">Pay now</a>` },
    ],
    verify: ["A test payment through the link shows in transaction search", "The QR code opens the same page on a phone"],
    related: ["replace-button", "invoicing-setup"],
  },
  {
    id: "replace-button", track: "merchant", kind: "lowcode", area: "hosted", minutes: 20,
    title: "Replace an Authorize.net payment button on your website",
    summary: "Swap old Simple Checkout or payment buttons for Visa Acceptance options.",
    prerequisites: ["Edit access to your website", "A Pay by Link (see the Pay by Link guide)"],
    steps: [
      { id: "s1", title: "Find every old button", body: "Search your site, email templates and printed materials for Authorize.net button code or links.", authnetNote: "Old buttons post to authorize.net simple checkout addresses." },
      { id: "s2", title: "Pick the replacement", body: "Use a Pay by Link button for simple payments, or Unified Checkout if you need a cart and wallets." },
      { id: "s3", title: "Swap the code", body: "Replace the old button HTML with the new link or button code." },
      { id: "s4", title: "Reprint QR codes", body: "Replace printed QR codes that point to Authorize.net." },
    ],
    verify: ["No page links to authorize.net any more", "A test payment completes from the new button"],
    related: ["pay-by-link"],
  },
  {
    id: "invoicing-setup", track: "merchant", kind: "lowcode", area: "hosted", minutes: 25,
    title: "Set up invoicing with branding and reminders",
    summary: "Recreate your Authorize.net invoices with your logo, terms and automatic reminders.",
    prerequisites: ["Your logo", "Your invoice wording and payment terms"],
    steps: [
      { id: "s1", title: "Brand the invoice", body: "Upload your logo and set colors, business details and footer text." },
      { id: "s2", title: "Set reminders", body: "Choose when unpaid invoices get reminder emails." },
      { id: "s3", title: "Send a test invoice", body: "Send one to yourself and pay it with a test card." },
      { id: "s4", title: "Close out old invoices", body: "Let open Authorize.net invoices finish before closing that account; their links stop working afterwards." },
    ],
    verify: ["The test invoice arrives branded and can be paid", "A reminder is sent on schedule"],
    related: ["pay-by-link", "recurring-move"],
  },
  {
    id: "recurring-move", track: "merchant", kind: "lowcode", area: "hosted", minutes: 240,
    title: "Move recurring billing (ARB) subscriptions to plans and subscriptions",
    summary: "Rebuild Automated Recurring Billing schedules as Visa Acceptance plans and subscriptions, whether you set them up in the portal or by API.",
    risk: "High risk and difficulty: subscriptions depend on saved cards moving first, ARB has no plans to copy, and a cutover without a freeze window can charge customers twice or not at all.",
    prerequisites: ["Saved cards already moved (see the saved cards guide) and the old-to-new token mapping file", "An export of every active ARB subscription", "A cutover date agreed with finance and support"],
    steps: [
      { id: "s1", title: "Export every active subscription", body: "From the Merchant Interface subscription report or the ARB API (ARBGetSubscriptionListRequest), record: subscription ID, customer profile, amount, interval, start date, total and remaining occurrences, trial amount and occurrences, next charge date and status.", authnetNote: "ARB subscriptions can be on a CIM profile or carry their own card; both need a token on the new side." },
      { id: "s2", title: "Clean the list", body: "Remove expired, suspended and cancelled subscriptions you will not move; fix ones with expired cards or past failed payments before cutover." },
      { id: "s3", title: "Design plans", body: "Group subscriptions by amount, currency and interval (for example 29.99 USD monthly). Create one plan per group; one-off amounts can use a plan with an amount override.", authnetNote: "ARB had no plans: every subscription stood alone, so this grouping is new work." },
      { id: "s4", title: "Map the schedule fields", body: "Interval unit and length → billing period; totalOccurrences → number of billing cycles (9999 means no end); trial occurrences and amount → a trial period; next charge date → subscription start date." },
      { id: "s5", title: "Freeze Authorize.net", body: "Pick a window with as few charges due as possible, suspend ARB subscriptions (portal or ARBUpdateSubscriptionRequest), and stop creating new ones." },
      { id: "s6", title: "Create subscriptions", body: "Create each subscription on the new customer token with the plan and the next charge date as its start. Use the portal for a few, the API for many.", snippet: `POST /rbs/v1/subscriptions\n{\n  "subscriptionInformation": { "planId": "PLAN_ID", "name": "Gold monthly", "startDate": "2027-01-15" },\n  "paymentInformation": { "customer": { "id": "NEW_TMS_CUSTOMER_ID" } }\n}` },
      { id: "s7", title: "Reconcile and cancel the old ones", body: "Compare counts, amounts and next charge dates on both sides, then cancel the Authorize.net subscriptions." },
      { id: "s8", title: "Watch the first cycle", body: "Check every charge in the first billing cycle for duplicates, misses and declines; have a refund plan ready." },
    ],
    verify: ["Subscription counts, amounts and next charge dates match on both sides", "No customer is charged twice or missed in the first cycle", "All Authorize.net subscriptions are cancelled"],
    related: ["stored-data-plan", "cim-tokens", "arb-api"],
  },

  {
    id: "stored-data-plan", track: "merchant", kind: "portal", area: "portal", minutes: 60,
    title: "Plan the saved cards and subscriptions move (CIM and ARB together)",
    summary: "The no-code planning steps for the hardest part of the move: saved customers and recurring billing, whether you manage them in the portal or by API.",
    risk: "High risk: this is the step most likely to delay the move. Start it first; the secure card export alone can take weeks.",
    prerequisites: ["Someone who knows how saved cards and subscriptions are used today", "Contacts at both Authorize.net and Visa Acceptance"],
    steps: [
      { id: "s1", title: "Find where they are used", body: "List whether saved customers and subscriptions are created by staff in the Merchant Interface, by your website or software through the API, or both." },
      { id: "s2", title: "Count them", body: "Count saved customers, saved cards and active subscriptions; note any that share a card." },
      { id: "s3", title: "Request the export early", body: "Ask both providers to start the secure card data move as soon as you decide to move; agree dates." },
      { id: "s4", title: "Pick the freeze window", body: "Choose dates when no new saved cards or subscriptions are created and few charges are due." },
      { id: "s5", title: "Tell customers if needed", body: "Prepare a message for customers whose card is expired or failing, so they can update it after the move." },
      { id: "s6", title: "Order the work", body: "Cards first, then subscriptions on the new tokens, then switch charging, then cancel old schedules." },
    ],
    verify: ["Export dates are agreed with both providers", "A freeze window is on the calendar", "Finance and support know the plan"],
    related: ["cim-tokens", "recurring-move"],
  },
  // Merchant: API
  {
    id: "sandbox-keys", track: "merchant", kind: "api", area: "api", minutes: 30,
    title: "Create sandbox keys and sign a first request with an SDK",
    summary: "Get REST credentials and make a signed test call.",
    prerequisites: ["A sandbox account", "A server-side language with an official SDK"],
    steps: [
      { id: "s1", title: "Create a key", body: "In the sandbox portal, create a shared-secret key (HTTP Signature) or a certificate (JWT).", authnetNote: "Replaces the API Login ID and Transaction Key." },
      { id: "s2", title: "Store it safely", body: "Keep the key in your server's secret store, never in browser code or source control." },
      { id: "s3", title: "Install the SDK", body: "Install the official SDK; it signs each request for you." },
      { id: "s4", title: "Make a test call", body: "Send a small test payment to the sandbox.", snippet: `POST https://apitest.cybersource.com/pts/v2/payments\n# headers: v-c-merchant-id, Date, Host, Digest, Signature (added by the SDK)` },
    ],
    verify: ["The sandbox returns 201 with status AUTHORIZED"],
    related: ["rest-payment"],
  },
  {
    id: "rest-payment", track: "merchant", kind: "api", area: "api", minutes: 120,
    title: "Replace AIM or createTransactionRequest with a REST payment",
    summary: "Rewrite your charge, capture, refund and void calls.",
    prerequisites: ["Sandbox keys (see the sandbox guide)", "A list of every transaction type you send"],
    steps: [
      { id: "s1", title: "Map transaction types", body: "authCaptureTransaction → payment with capture true; authOnlyTransaction → payment; priorAuthCaptureTransaction → capture; refundTransaction → refund; voidTransaction → void.", authnetNote: "AIM sent x_ name-value fields; createTransactionRequest sent XML or JSON." },
      { id: "s2", title: "Send the payment", body: "Build the REST payment request.", snippet: `{\n  "clientReferenceInformation": { "code": "order-1001" },\n  "processingInformation": { "capture": true },\n  "orderInformation": { "amountDetails": { "totalAmount": "25.00", "currency": "USD" } }\n}` },
      { id: "s3", title: "Handle responses", body: "Read status and errorInformation.reason instead of Authorize.net response codes; update decline messages." },
      { id: "s4", title: "Avoid duplicates", body: "Send a unique client reference per order and retry safely." },
    ],
    verify: ["Sale, capture, refund and void pass in sandbox", "Declines show the right message"],
    related: ["sandbox-keys", "accept-js", "legacy-replace"],
  },
  {
    id: "accept-js", track: "merchant", kind: "api", area: "api", minutes: 90,
    title: "Swap Accept.js for Microform or Unified Checkout",
    summary: "Keep card data off your servers with a hosted field or full hosted checkout.",
    prerequisites: ["Sandbox keys", "Access to your checkout page code"],
    steps: [
      { id: "s1", title: "Pick the option", body: "Microform for card fields inside your own form; Unified Checkout for a full checkout with wallets." },
      { id: "s2", title: "Create a capture context", body: "Your server requests a short-lived capture context and passes it to the page." },
      { id: "s3", title: "Load the fields", body: "Load the Visa Acceptance script with the capture context to show the secure fields.", authnetNote: "Accept.js returned opaqueData; Visa Acceptance returns a transient token." },
      { id: "s4", title: "Pay with the token", body: "Send the transient token to your server and use it in the payment request." },
    ],
    verify: ["Card numbers never reach your server logs", "A test payment with the token succeeds"],
    related: ["rest-payment"],
  },
  {
    id: "cim-tokens", track: "merchant", kind: "api", area: "api", minutes: 480,
    title: "Move saved customers and cards (CIM) to Token Management Service",
    summary: "Export Customer Information Manager profiles, have them imported into Token Management Service, and switch every saved-card charge to the new tokens.",
    risk: "High risk and difficulty: card numbers cannot be copied, exported to you or re-keyed. They move only through a secure export between the two providers, with weeks of lead time, and every system that stores a profile ID has to change.",
    prerequisites: ["Approval from both providers for a secure card data move", "A list of every system that stores a CIM profile or payment profile ID (site, CRM, billing jobs)", "An encryption key exchange set up by the providers"],
    steps: [
      { id: "s1", title: "Inventory profiles", body: "Count customer profiles, payment profiles per customer and shipping addresses; note which are used by ARB subscriptions.", authnetNote: "CIM stores a customer profile ID with one or more payment profile IDs and shipping address IDs." },
      { id: "s2", title: "Request the secure export", body: "Ask Authorize.net for a card data export to Visa Acceptance. Never download or handle raw card numbers yourself; the file goes provider to provider, encrypted." },
      { id: "s3", title: "Import and get the mapping file", body: "Visa Acceptance imports the cards into Token Management Service and returns a mapping: old customer and payment profile IDs → new customer, payment instrument and shipping address IDs." },
      { id: "s4", title: "Load the mapping", body: "Store the new IDs next to each customer in your systems; keep the old IDs until cutover is done." },
      { id: "s5", title: "Switch charge calls", body: "Charge saved customers with the new customer or payment instrument ID instead of the CIM profile.", snippet: `POST /pts/v2/payments\n{\n  "paymentInformation": { "customer": { "id": "NEW_TMS_CUSTOMER_ID" } },\n  "orderInformation": { "amountDetails": { "totalAmount": "49.00", "currency": "USD" } }\n}` },
      { id: "s6", title: "Catch the gap", body: "Cards added or updated in Authorize.net after the export are missing: freeze card updates, or run a second delta export just before cutover." },
      { id: "s7", title: "Move portal users too", body: "Staff who managed saved customers in the Merchant Interface now use Customers in the Visa Acceptance for SMB Portal; train them on finding and charging a saved customer." },
    ],
    verify: ["Every active profile has a new token in the mapping", "A test charge on moved tokens succeeds", "No system still sends CIM profile IDs"],
    related: ["stored-data-plan", "recurring-move", "rest-payment"],
  },

  {
    id: "webhooks", track: "merchant", kind: "api", area: "api", minutes: 60,
    title: "Subscribe to webhooks and verify signatures (replacing Silent Post)",
    summary: "Get payment and refund events pushed to your server.",
    prerequisites: ["A public https endpoint on your server", "Sandbox keys"],
    steps: [
      { id: "s1", title: "List events you use", body: "Map each Authorize.net webhook or Silent Post use to a Visa Acceptance event.", authnetNote: "net.authorize.payment.authcapture.created → payments.payments.accept" },
      { id: "s2", title: "Create a subscription", body: "Subscribe your endpoint to the events you need." },
      { id: "s3", title: "Verify signatures", body: "Check each notification's signature on your server and reject anything that fails." },
      { id: "s4", title: "Make handlers repeat-safe", body: "Events can arrive twice; ignore ones you have already processed." },
    ],
    verify: ["A sandbox payment triggers a verified event", "A tampered event is rejected"],
    related: ["rest-payment"],
  },
  {
    id: "legacy-replace", track: "merchant", kind: "api", area: "api", minutes: 180,
    title: "Replace SIM, DPM and SOAP integrations",
    summary: "Rewrite older Authorize.net integrations, which have no direct Visa Acceptance equivalent.",
    prerequisites: ["A code search for SIM, DPM and SOAP usage"],
    steps: [
      { id: "s1", title: "Find them", body: "Search code for x_fp_hash, x_relay_url, SOAP endpoints and Service.asmx." },
      { id: "s2", title: "SIM → hosted checkout", body: "Replace SIM forms with Unified Checkout or Pay by Link." },
      { id: "s3", title: "DPM → secure fields", body: "Replace Direct Post forms with Microform or Unified Checkout." },
      { id: "s4", title: "SOAP → REST", body: "Rewrite SOAP calls (ARB, CIM) as REST calls rather than porting them." },
    ],
    verify: ["No SIM, DPM or SOAP code remains", "Replacements pass sandbox tests"],
    related: ["accept-js", "rest-payment"],
  },
  {
    id: "arb-api", track: "merchant", kind: "api", area: "api", minutes: 240,
    title: "Rewrite ARB API calls as Recurring Billing API calls",
    summary: "Replace ARBCreate, ARBUpdate, ARBCancel and status calls with plans and subscriptions in the Recurring Billing API.",
    risk: "High difficulty: ARB has no plans, so your sign-up flow must create or pick a plan first, and update and cancel logic changes shape.",
    prerequisites: ["Sandbox keys", "Saved cards on Token Management Service (see the saved cards guide)"],
    steps: [
      { id: "s1", title: "Map the calls", body: "ARBCreateSubscriptionRequest → create plan (once) + create subscription; ARBUpdateSubscriptionRequest → update subscription; ARBCancelSubscriptionRequest → cancel; ARBGetSubscriptionStatusRequest → get subscription.", authnetNote: "ARB also had SOAP versions of these calls; rewrite those the same way." },
      { id: "s2", title: "Create plans", body: "Create a plan for each price and interval you sell.", snippet: `POST /rbs/v1/plans\n{\n  "planInformation": { "name": "Gold monthly", "billingPeriod": { "length": "1", "unit": "M" }, "billingCycles": { "total": "12" } },\n  "orderInformation": { "amountDetails": { "billingAmount": "29.99", "currency": "USD" } }\n}` },
      { id: "s3", title: "Create subscriptions on tokens", body: "Create a subscription with the plan ID and the customer's Token Management Service ID." },
      { id: "s4", title: "Handle changes", body: "Price changes move a subscriber to another plan or use an amount override; card changes update the customer's payment instrument, not the subscription." },
      { id: "s5", title: "Listen for billing events", body: "Subscribe to recurring billing webhooks to record charges and failures instead of polling." },
    ],
    verify: ["Create, update, cancel and status work in sandbox", "A failed renewal is recorded through a webhook"],
    related: ["recurring-move", "cim-tokens", "webhooks"],
  },
  // Partner
  {
    id: "hierarchy", track: "partner", kind: "portal", area: "portfolio", minutes: 60,
    title: "Model your portfolio hierarchy",
    summary: "Decide how your portfolio, accounts and merchants are organized before boarding anyone.",
    prerequisites: ["Your merchant list with business type and location"],
    steps: [
      { id: "s1", title: "Group merchants", body: "Group merchants by how you support and report on them (region, vertical, sub-partner)." },
      { id: "s2", title: "Choose levels", body: "Map groups to portfolio, account and merchant levels.", authnetNote: "Authorize.net had two levels: reseller and merchant." },
      { id: "s3", title: "Decide ownership", body: "Decide which level owns users, keys and reporting." },
    ],
    verify: ["Every merchant has one place in the hierarchy", "Reporting needs are covered by a level"],
    related: ["boarding", "keys-model"],
  },
  {
    id: "boarding", track: "partner", kind: "api", area: "portfolio", minutes: 120,
    title: "Board a merchant manually, then with the Boarding API",
    summary: "Board your first merchant by hand, then automate it.",
    prerequisites: ["Partner portal access", "Boarding API credentials", "A boarding template per merchant type"],
    steps: [
      { id: "s1", title: "Board one by hand", body: "Create one merchant in the partner portal to learn the required fields." },
      { id: "s2", title: "Build templates", body: "Create a template for each merchant type you sell (products, processor, pricing)." },
      { id: "s3", title: "Call the Boarding API", body: "Submit the registration from your system.", snippet: `POST /boarding/v1/registrations\n{ "organizationInformation": { "parentOrganizationId": "your_portfolio", "type": "MERCHANT" } }` },
      { id: "s4", title: "Track status", body: "Poll or subscribe to registration status and handle underwriting follow-ups." },
    ],
    verify: ["A test merchant reaches active status", "Its products match the template"],
    related: ["hierarchy", "waves"],
  },
  {
    id: "keys-model", track: "partner", kind: "api", area: "portfolio", minutes: 45,
    title: "Choose portfolio keys vs per-merchant keys",
    summary: "Decide whether your platform transacts for merchants with one portfolio key or a key per merchant.",
    prerequisites: ["Your hierarchy (see the hierarchy guide)"],
    steps: [
      { id: "s1", title: "Compare options", body: "Portfolio (meta) keys let one key act for child merchants; per-merchant keys isolate each merchant.", authnetNote: "Authorize.net used a Login ID and Transaction Key per merchant." },
      { id: "s2", title: "Pick and document", body: "Platforms usually choose portfolio keys; merchants that integrate themselves keep their own." },
      { id: "s3", title: "Lock them down", body: "Keep keys server-side only, restrict who can create them and rotate them on a schedule." },
    ],
    verify: ["A test call with the chosen key transacts for the right merchant only"],
    related: ["boarding"],
  },
  {
    id: "waves", track: "partner", kind: "portal", area: "portfolio", minutes: 60,
    title: "Plan and run a pilot wave, then full waves",
    summary: "Move a small group first, learn, then move the rest in planned batches.",
    prerequisites: ["Boarding working end to end", "Merchant communication templates"],
    steps: [
      { id: "s1", title: "Pick the pilot", body: "Choose 5–10 friendly merchants with typical setups." },
      { id: "s2", title: "Brief merchants", body: "Tell each merchant the dates, what changes for them and who to call." },
      { id: "s3", title: "Run the pilot", body: "Board, move cards and schedules, and watch the first settlement." },
      { id: "s4", title: "Size the waves", body: "Set wave size from pilot effort and support capacity; repeat until done." },
    ],
    verify: ["Pilot merchants settle and reconcile correctly", "Support tickets per merchant drop wave to wave"],
    related: ["boarding", "partner-support"],
  },
  {
    id: "partner-support", track: "partner", kind: "portal", area: "portfolio", minutes: 30,
    title: "Set up partner support roles and portfolio reporting",
    summary: "Give your team the right access to help merchants and see the whole portfolio.",
    prerequisites: ["Partner portal admin access"],
    steps: [
      { id: "s1", title: "Create support roles", body: "Create read-only and support roles separate from merchant admin roles." },
      { id: "s2", title: "Delegate access", body: "Give support staff access to the merchants they help, not the whole portfolio." },
      { id: "s3", title: "Set up portfolio reports", body: "Schedule portfolio-level reports and compare them with processor and residual statements.", authnetNote: "Replaces Authorize.net reseller activity and residual reports." },
    ],
    verify: ["Support staff can view but not change merchant settings", "Portfolio totals match statements"],
    related: ["waves"],
  },
];

export function guidesFor(track: "merchant" | "partner", kind?: GuideKind): HowToGuide[] {
  return howToGuides.filter((g) => g.track === track && (!kind || g.kind === kind));
}

export function guideById(track: "merchant" | "partner", id: string): HowToGuide | undefined {
  return howToGuides.find((g) => g.track === track && g.id === id);
}
