// Side-by-side portal walkthroughs: the same everyday task in the Authorize.net Merchant Interface
// (New Experience 2.0) and in the Visa Acceptance for SMB Portal. Every path is copied from the
// official help page listed in its `source`; edit data here, never in the page.
import type { GuideLink } from "./types";

export interface SidePath {
  /** Menu path as the vendor's help page writes it. */
  path: string;
  steps: string[];
  source: GuideLink;
}

export interface SideBySideTask {
  id: string;
  title: string;
  /** Comparison rows (Mapping.id) whose "See side by side" link opens this task. */
  mappingIds: string[];
  authnet: SidePath;
  vas: SidePath;
  /** What behaves differently, in plain words. */
  watch: string;
}

const ANET = "https://support.authorize.net/knowledgebase/article/";
const SMB = "https://developer.visaacceptance.com/docs/anetvap/en-us/smb-partner/merchant-boarding/all/na/";

export const sideBySideTasks: SideBySideTask[] = [
  {
    id: "take-payment",
    title: "Take a card payment by hand",
    mappingIds: ["vt"],
    authnet: {
      path: "Payments > Accept Payment",
      steps: ["Sign in to the Merchant Interface (New Experience 2.0).", "Click Payments in the left navigation, then Accept Payment.", "Select the payment method type and the transaction type.", "Enter the amount, card number and expiration date, plus any fields your account requires.", "Click Charge and review the result page."],
      source: { label: "Authorize.net: What is Accept Payment and how to use it (2.0)", url: `${ANET}KA-05235/` },
    },
    vas: {
      path: "Payment Center > Transactions > Take a Payment",
      steps: ["Sign in to the Visa Acceptance for SMB Portal (use the sandbox portal to practise).", "From the main navigation, choose Payment Center.", "Click Transactions, then Take a Payment.", "Enter the amount and card details.", "Click Charge."],
      source: { label: "Visa Acceptance for SMB: Get started with Payment Center", url: "https://docs.visaacceptance.com/experience/merchant/payments/payments-vassmb/get-started-payments-vassmb/" },
    },
    watch: "Authorize.net form field settings (Account > Account and API Settings > Accept Payment Form Fields) do not carry over; check which fields your staff need before go-live.",
  },
  {
    id: "find-transaction",
    title: "Find a transaction",
    mappingIds: ["search"],
    authnet: {
      path: "Payments > Manage Transactions",
      steps: ["Sign in to the Merchant Interface (New Experience 2.0).", "Click Payments in the left navigation, then Manage Transactions.", "The page opens on Unsettled transactions; switch between Unsettled, Settled and Suspicious as needed.", "Use Quick Search (transaction ID, customer name, email, amount or card number) or Filter.", "Click the Transaction ID to open its details."],
      source: { label: "Authorize.net: Search for and manage transactions (2.0)", url: `${ANET}KA-05371/en-us` },
    },
    vas: {
      path: "Payment Center > Transactions",
      steps: ["Sign in to the Visa Acceptance for SMB Portal.", "Choose Payment Center, then the Transactions tab.", "Set the date range.", "Search by customer name, card number or amount, or filter by source (such as invoice, recurring or Pay by Link), type and status.", "Click the transaction to open its details."],
      source: { label: "Visa Acceptance for SMB: Transaction summary and filters", url: "https://developer.visaacceptance.com/docs/anetvap/en-us/smb-merchant/user/all/na/vas-smb-olh-merchant/payment-center-intro/payment-center-trx-filters.html" },
    },
    watch: "Authorize.net transaction identifiers do not exist in Visa Acceptance; keep the Authorize.net account readable to look up history from before the switch.",
  },
  {
    id: "refund",
    title: "Refund a settled payment",
    mappingIds: ["search", "vt"],
    authnet: {
      path: "Payments > Manage Transactions > Transaction ID > Refund",
      steps: ["Sign in to the Merchant Interface (New Experience 2.0).", "Click Payments, then Manage Transactions.", "Set the date range and search criteria to find the payment.", "Click the Transaction ID, then Refund on the Transaction Detail screen.", "Change the amount for a partial refund, choose whether to email a receipt, and click OK."],
      source: { label: "Authorize.net: How to issue a refund transaction (2.0)", url: `${ANET}KA-09324/en-us` },
    },
    vas: {
      path: "Payment Center > Transactions > transaction > Refund",
      steps: ["Sign in to the Visa Acceptance for SMB Portal.", "Choose Payment Center, then Transactions.", "Find and open the settled transaction.", "Click Refund in the transaction details.", "Choose a full or partial amount and confirm."],
      source: { label: "Visa Acceptance for SMB: Refund transactions", url: `${SMB}vas-smb-payment-center-user-guide/vas-smb-transactions-overview/vas-smb-refunding-transactions.html` },
    },
    watch: "A payment taken in Authorize.net must be refunded in Authorize.net. Authorize.net only refunds payments settled in the last 180 days, so keep that account open after the switch.",
  },
  {
    id: "void",
    title: "Void a payment before it settles",
    mappingIds: ["search"],
    authnet: {
      path: "Payments > Manage Transactions > Unsettled > Transaction ID > Void",
      steps: ["Sign in to the Merchant Interface (New Experience 2.0).", "Click Payments, then Manage Transactions.", "Click Unsettled under Quick Filters.", "Click the Transaction ID, then Void.", "Click OK to confirm."],
      source: { label: "Authorize.net: How to void transactions (2.0)", url: "https://support.authorize.net/knowledgebase/Knowledgearticle/?code=KA-09355" },
    },
    vas: {
      path: "Payment Center > Transactions > pending transaction > Void",
      steps: ["Sign in to the Visa Acceptance for SMB Portal.", "Choose Payment Center, then Transactions.", "Find and open the pending transaction.", "Click Void in the transaction details.", "Confirm the void."],
      source: { label: "Visa Acceptance for SMB: Void transactions", url: `${SMB}vas-smb-payment-center-user-guide/vas-smb-transactions-overview/vas-smb-voiding-transactions.html` },
    },
    watch: "Both systems only void before settlement; after that, issue a refund. Batch cut-off times may differ, so confirm yours.",
  },
  {
    id: "download-report",
    title: "Download transactions for reconciliation",
    mappingIds: ["reports"],
    authnet: {
      path: "Payments > Manage Transactions > Download",
      steps: ["Sign in to the Merchant Interface (New Experience 2.0).", "Go to Payments > Manage Transactions.", "Search for the transactions you need.", "Select Download and choose the format."],
      source: { label: "Authorize.net: New Merchant Experience (2.0) frequently asked questions", url: `${ANET}KA-08812/en-us` },
    },
    vas: {
      path: "Reports > Create report",
      steps: ["Sign in to the Visa Acceptance for SMB Portal.", "Click Reports.", "Click Create report, choose the report type and enter a unique name.", "Choose one-time, daily, weekly or monthly (custom ranges up to 31 days, last 12 months only).", "Choose comma-separated values (CSV) or extensible markup language (XML), click Generate report, then download it when it finishes processing."],
      source: { label: "Visa Acceptance for SMB: Get started with reports", url: "https://docs.visaacceptance.com/experience/merchant/reporting-txn-details/reporting-vassmb/get-started-reports-vassmb/" },
    },
    watch: "Reports are generated, not instant: set up recurring daily reports before the switch so the first day can be reconciled. Authorize.net keeps about three years of history, so download what you need to keep.",
  },
  {
    id: "add-user",
    title: "Add a user and choose their role",
    mappingIds: ["users"],
    authnet: {
      path: "Account > Manage Users > + Add New User",
      steps: ["Sign in to the Merchant Interface (New Experience 2.0).", "Select Manage Users under Account in the left menu.", "Click + Add New User.", "Fill in the user's details, role and notifications.", "Click Add User and confirm with the one-time code sent by email or text."],
      source: { label: "Authorize.net: Add and manage users (2.0)", url: `${ANET}KA-05368/` },
    },
    vas: {
      path: "Settings > User management > Users > Add user",
      steps: ["Sign in to the Visa Acceptance for SMB Portal.", "Click Settings, then the User management card under System Administration.", "On the Users tab, click Add user.", "Enter a unique login username, email address and phone number.", "Choose a role (View role permissions shows what it allows) and save."],
      source: { label: "Visa Acceptance for SMB: User management", url: "https://docs.visaacceptance.com/experience/merchant/get-started/manage-accts-vassmb/user-management-manage-accts-vassmb/" },
    },
    watch: "Authorize.net roles and individual permission ticks do not map one to one; check each role's permissions before inviting staff.",
  },
  {
    id: "saved-customer",
    title: "Save a customer and their card",
    mappingIds: ["cim-portal", "cim"],
    authnet: {
      path: "Customers > Add New Customers (Customer Information Manager)",
      steps: ["Sign in to the Merchant Interface (New Experience 2.0).", "Click Customers > Add New Customers in the left navigation.", "Enter the customer details, payment methods and shipping addresses.", "Click Save."],
      source: { label: "Authorize.net: How to use Customer Information Manager (2.0)", url: `${ANET}KA-07407/` },
    },
    vas: {
      path: "Customers > Add customer",
      steps: ["Sign in to the Visa Acceptance for SMB Portal.", "Click Customers in the left navigation.", "Click Add customer and enter the required fields, card and billing address.", "Choose the shipping address option.", "Click Save customer."],
      source: { label: "Visa Acceptance for SMB: Get started with customers", url: "https://docs.visaacceptance.com/experience/merchant/payments/payments-customer-vassmb/get-started-customers-vassmb/" },
    },
    watch: "This is for new customers only. Existing saved cards cannot be retyped; they move through a secure provider-to-provider transfer (see the stored data guide).",
  },
  {
    id: "subscription",
    title: "Create a recurring subscription",
    mappingIds: ["arb-portal", "arb"],
    authnet: {
      path: "Payments > Subscriptions > Create a New ARB Subscription",
      steps: ["Sign in to the Merchant Interface (New Experience 2.0).", "Click Payments in the left navigation, then Subscriptions.", "Click Create a New ARB Subscription.", "Fill in the subscription, payment and shipping information.", "Click Save."],
      source: { label: "Authorize.net: How to use Automated Recurring Billing (2.0)", url: `${ANET}KA-07406/` },
    },
    vas: {
      path: "Payment Center > Subscriptions > Create Subscription",
      steps: ["Sign in to the Visa Acceptance for SMB Portal.", "Choose Payment Center, then Subscriptions.", "Click Create Subscription and choose or create a customer.", "Enter the subscription name and choose an active plan (or create one).", "Choose the start date, review and save."],
      source: { label: "Visa Acceptance for SMB: Create subscriptions", url: `${SMB}vas-smb-payment-center-user-guide/vas-smb-subscriptions-overview/vas-smb-creating-subscriptions.html` },
    },
    watch: "Visa Acceptance needs a plan and a saved customer first; Automated Recurring Billing (ARB) subscriptions stood alone. Cancel the Authorize.net subscription only after the new one is set, so nobody is charged twice.",
  },
  {
    id: "invoice",
    title: "Send an invoice",
    mappingIds: ["invoicing", "paylink"],
    authnet: {
      path: "Payments > Invoicing > + Create Invoice",
      steps: ["Sign in to the Merchant Interface (New Experience 2.0).", "Click Payments in the left navigation, then Invoicing.", "Select + Create Invoice.", "Enter the invoice number, description, due date, customer and items.", "Send the invoice."],
      source: { label: "Authorize.net: How to use Invoicing (2.0)", url: `${ANET}KA-07618/en-us` },
    },
    vas: {
      path: "Payment Center > Invoices > Create Invoice",
      steps: ["Sign in to the Visa Acceptance for SMB Portal.", "Choose Payment Center, then Invoices.", "Click Create Invoice and enter the customer name and email.", "Enter the invoice number, description, currency and due date.", "Add the price or items, then send."],
      source: { label: "Visa Acceptance for SMB: Create single item invoices", url: `${SMB}vas-smb-payment-center-user-guide/vas-smb-invoices-overview/vas-smb-creating-invoices-overview/vas-smb-creating-single-item-invoices.html` },
    },
    watch: "Open Authorize.net invoices stay payable there; recreate unpaid ones in Visa Acceptance with the same invoice number, then cancel the old one.",
  },
];

/** The task a comparison row's "See side by side" link opens, if any. */
export function sideBySideForMapping(mappingId: string): SideBySideTask | undefined {
  return sideBySideTasks.find((t) => t.mappingIds.includes(mappingId));
}
