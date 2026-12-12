import { sideBySideTasks } from "./side-by-side";
import { expandGuides } from "./terminology";
import type { HowToGuide } from "./types";
import type { Track } from "./track";

interface WalkthroughDetails { prerequisites: string[]; steps: [string, string][]; verify: string[]; recovery: string }
const details: Record<string, WalkthroughDetails> = {
  "take-payment": {
    prerequisites: ["A user permitted to take payments", "Sandbox access and a sandbox test card for rehearsal", "The agreed amount and billing information"],
    steps: [["Open the payment form", "Choose Payment Center > Transactions > Take a Payment."], ["Choose the payment type", "Choose Quick payment (non-itemized) for a simple charge, or Itemized sale for line items. Check Authorize only only if you intend to capture later."], ["Enter the payment details", "Enter currency, amount, card details and billing address. Add customer information, description and shipping details where needed. Calculate and review the total before submission."], ["Charge and record the result", "Click Charge once. Review the result and save the transaction identifier, amount and date. A successful payment offers receipt and transaction-details options."], ["Check the transaction and receipt", "Open the transaction in Transactions and confirm its state and amount. Verify the customer email before sending a receipt; authorization is not proof of bank settlement."]],
    verify: ["The transaction appears once with the intended amount and currency", "The recorded identifier opens the correct transaction", "The receipt reaches the intended customer when requested"], recovery: "If the result is unclear or the page times out, search Transactions before clicking Charge again. If the payment is declined, review the result and request another payment method rather than repeatedly submitting.",
  },
  "find-transaction": {
    prerequisites: ["Permission to view transactions", "A transaction identifier, customer, amount or approximate date"],
    steps: [["Open Transactions", "Choose Payment Center > Transactions. Review the visible sales, transaction and refund metrics."], ["Set a useful date range", "Choose the date range for the payment. Check the account time zone when searching around midnight."], ["Search and narrow the results", "Search by customer name, date, transaction identifier, amount or card last four digits. Combine source, type and status filters to distinguish online, invoice, recurring and link payments."], ["Open the matching transaction", "Select the transaction. Review payment and customer details, billing and shipping addresses, transaction history and any itemized breakdown."], ["Record the outcome", "Record the transaction identifier, source, amount and status. Only use actions available for that transaction; a pending payment and a settled payment have different correction options."]],
    verify: ["The transaction details match the intended customer, amount and date", "The source and status explain the payment lifecycle"], recovery: "Clear overly restrictive filters and widen the date range. Confirm the merchant and environment. Payments taken in Authorize.net remain in Authorize.net; their identifiers cannot be looked up as Visa Acceptance transactions.",
  },
  refund: {
    prerequisites: ["Refund permission", "A settled Visa Acceptance payment", "The authorized refund amount and customer communication plan"],
    steps: [["Locate the settled payment", "Choose Payment Center > Transactions and find the original payment. Check the customer, amount and settlement state."], ["Open the refund action", "Open the transaction details and click Refund. Refunds are available only after settlement."], ["Choose the amount", "Choose a full or partial refund. The refund cannot exceed the original transaction amount; review any refunds already recorded."], ["Confirm once", "Review the amount and confirm the refund once. Save the refund details for support and finance."], ["Verify and notify", "Check the transaction history for the refund and reconcile it. The SMB documentation says funds typically appear on the customer's card in five to ten business days; do not promise an exact arrival date."]],
    verify: ["The refund is recorded against the intended original payment", "The refund amount matches the approved full or partial correction"], recovery: "If Refund is unavailable, check settlement, permissions and prior refunds. A sale taken in Authorize.net must be refunded there, not on this portal. Search transaction history before repeating an uncertain refund.",
  },
  void: {
    prerequisites: ["Permission to void payments", "A pending payment that has not settled"],
    steps: [["Find the pending transaction", "Choose Payment Center > Transactions, filter and open the pending payment. Confirm the customer and amount."], ["Choose Void", "Click Void in transaction details. This is a before-settlement action."], ["Confirm the void", "Confirm once and record the result."], ["Check the final record", "Return to transaction details and confirm the void in its status or history. No funds are transferred by the voided transaction."]],
    verify: ["The intended transaction is voided", "The correction is recorded for reconciliation"], recovery: "If the payment has settled, use Refund instead. If the result is unclear, inspect the transaction before attempting another correction. Do not void an unrelated transaction to compensate for an old Authorize.net payment.",
  },
  "download-report": {
    prerequisites: ["Reports permission", "The required report type and reconciliation period", "A spreadsheet or accounting import that supports the chosen format"],
    steps: [["Open Reports", "Choose Reports from the navigation. Review the generated report list."], ["Create a report", "Click Create report, choose Report type and enter a report name."], ["Choose the frequency and period", "Choose One-time, Daily, Weekly or Monthly. Configure the requested dates or processing schedule. Custom ranges cannot exceed 31 days; data from the past 12 months is available, and future dates are not valid."], ["Choose the output format", "Choose CSV for a spreadsheet or XML for a supported system integration."], ["Generate and download", "Click Generate report. The report appears with Processing status; wait for processing to finish and use its available download action."], ["Reconcile", "Check the period, time zone and totals before importing. Match payments and refunds to your ledger and deposits; preserve the original report for audit."]],
    verify: ["The generated file covers the intended period and opens correctly", "Finance can explain any difference between the report, ledger and deposit"], recovery: "If a report remains Processing, check it later before creating another copy. Correct the date range or permissions if unavailable. Export historical Authorize.net data separately; it does not appear in these reports.",
  },
  "add-user": {
    prerequisites: ["An administrator permitted to manage users", "The person's first and last name, unique email and username, and phone number", "The least-privilege role agreed for their job"],
    steps: [["Open User management", "Choose Settings, then the User management card in System Administration."], ["Review available permissions", "Open Roles and Permissions and inspect the available roles. Roles and permissions vary by account; do not assume old Authorize.net permission ticks carry over."], ["Add the user", "On Users, click Add user. Enter first name, last name, a unique username and email address, and phone number."], ["Choose the role and save", "Use Select a role, review View role permissions, optionally enter a job title, then click Add user."], ["Verify individual access", "Confirm the new user appears. Have the person sign in through the account's activation/sign-in process and check that only the intended functions are accessible. Never share an administrator login."]],
    verify: ["The user appears with the intended role and status", "The person can sign in and cannot access functions outside their job"], recovery: "Check required fields, unique username/email and administrator permissions. Use Disable for temporary access removal; Delete permanently removes the account and cannot be undone.",
  },
  "saved-customer": {
    prerequisites: ["Permission to manage Customers", "Customer name, valid email and billing address", "A sandbox test card for rehearsal; approved customer consent for production"],
    steps: [["Open Customers", "Choose Customers in the left navigation, then Add customer."], ["Enter the required fields", "Enter first name, last name, customer email, card number, expiration in YYYY-MM format and complete billing address."], ["Add optional references", "Add company name, customer reference identifier and phone number where needed. Keep the old customer reference in your mapping records without entering sensitive card data in notes."], ["Choose the shipping address", "Check Shipping address same as billing or enter a separate address. Review the information for accuracy."], ["Save and verify", "Click Save customer. Use View details in the confirmation to check the new profile and customer identifier; the saved payment method and shipping address are marked as default."]],
    verify: ["The profile has the intended customer details and a new customer identifier", "The intended default payment method and shipping address are saved"], recovery: "This form creates a new customer; it is not a saved-card import tool. Existing Authorize.net profiles require the secure provider-to-provider move and old-to-new token mapping. Never copy stored card numbers into a worksheet.",
  },
  subscription: {
    prerequisites: ["An active plan", "A saved customer with a payment method", "The intended next charge date and a checked Authorize.net subscription inventory"],
    steps: [["Open Subscriptions", "Choose Payment Center > Subscriptions > Create Subscription."], ["Choose the customer", "Choose or create the customer with the correct saved payment method. For moved customers, use the verified new token mapping."], ["Choose the plan", "Enter an optional subscription name. Choose an active plan or create a new one with the intended amount, currency, frequency and duration."], ["Choose the start date", "Use the next intended charge date, not a date that repeats a payment already taken by Authorize.net."], ["Review and save", "Review the customer, plan and start date, then save. A future start date produces Pending status; a start date of today is active immediately."], ["Reconcile the first cycle", "Check subscription details and payment history. Freeze and reconcile the old schedule before canceling it so both providers do not bill the customer. Keep the decision and old/new identifiers in your move worksheet."]],
    verify: ["The correct customer, plan and next charge date are recorded", "The first billing cycle has no duplicate or missed charge"], recovery: "Check that the plan is active and the customer has a payment method. Core billing details lock after the first payment; changing plan or price requires canceling and creating a new subscription. Cancellation is permanent and does not automatically refund payments. Avoid changes around payment processing; follow the documented timing restrictions.",
  },
  invoice: {
    prerequisites: ["Permission to create invoices", "Customer name and email, amount or line items, currency and due date", "A remaining-balance worksheet for any invoice moved from Authorize.net"],
    steps: [["Open Invoices", "Choose Payment Center > Invoices > Create Invoice."], ["Enter customer and invoice basics", "Enter the customer name and email. Enter an optional unique invoice number, description, currency and due date."], ["Choose Single or Itemized", "Choose Single and enter the price, or Itemized and add item name, quantity and unit price. Add optional shipping, taxes or discounts as applicable; do not mix invoice-level and line-item-level taxes or discounts."], ["Review the amount due", "For an open Authorize.net invoice, recreate only the remaining balance due and preserve its old reference in the worksheet. Enable partial payments only when intended."], ["Save or send", "Save as draft to review without an active customer link, or send immediately. Confirm the recipient email; a sent invoice includes a payment link."], ["Finish the old invoice and verify", "After sending the replacement, cancel the matching old Authorize.net invoice one at a time and notify the customer. In Visa Acceptance, review the invoice status, payment link and linked transaction history."]],
    verify: ["The customer receives the intended invoice and amount due", "Each moved invoice has an old/new reference and the old payment path is closed", "Payments and remaining balances reconcile without duplicate collection"], recovery: "Check the unique invoice number, email and required fields. Paid and Cancelled invoices cannot be edited. To stop an unpaid or partly paid Visa Acceptance invoice, open it, choose Cancel and confirm; cancellation permanently deactivates its payment link.",
  },
};

/** Task pages share the existing guide/export contract, without inventing authenticated portal URLs. */
export function portalWalkthrough(taskId: string, track: Track): { guide: HowToGuide; menuPath: string; recovery: string } | undefined {
  const task = sideBySideTasks.find(t => t.id === taskId);
  const detail = details[taskId];
  if (!task || !detail) return undefined;
  const guide: HowToGuide = {
    id: `portal-${task.id}`, track, kind: "portal", area: "portal", title: task.title,
    summary: `Follow ${task.vas.path} in the Visa Acceptance for SMB Portal.`, minutes: 15,
    prerequisites: detail.prerequisites,
    steps: detail.steps.map(([title, body], index) => ({ id: `s${index + 1}`, title, body, ...(index === 0 ? { authnetNote: task.authnet.path } : {}) })),
    verify: detail.verify, related: [],
    primaryAction: { label: "Sign in to sandbox portal", url: "https://businesscentertest.visaacceptance.com/ebc2/" },
    secondaryAction: { label: "Sign in to production portal", url: "https://businesscenter.visaacceptance.com/ebc2/" },
    sources: [task.vas.source],
  };
  const expanded = expandGuides([guide])[0];
  if (!expanded) return undefined;
  return { guide: expanded, menuPath: task.vas.path, recovery: detail.recovery };
}
