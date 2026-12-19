import type { GuideLink } from "./types";

/** Reference paths are API fields; blueprint keys are a workbench format, not a payment request. */
export const customerMappingFields = [
  { key: "authnet.customerProfileId", source: "profile.customerProfileId", target: "customerTokenId (the customer token's id)", note: "Confirm the new customer identifier for this merchant. Never reuse or derive it from the old identifier." },
  { key: "authnet.customerPaymentProfileId", source: "profile.paymentProfiles[].customerPaymentProfileId", target: "_embedded.paymentInstruments[].id", note: "Keep one mapping row per old payment profile. A customer can have several payment instruments; do not match by list position." },
  { key: "tms.instrumentIdentifierId", source: "No interchangeable Authorize.net identifier", target: "_embedded.paymentInstruments[].instrumentIdentifier.id", note: "Optional reference, separate from the customer and payment instrument identifiers. Leave null until confirmed." },
  { key: "merchantScope", source: "Authorize.net account owning the profile", target: "Confirmed Visa Acceptance transacting merchant identifier", note: "Record the source account reference and target merchant separately; the same old profile number in another account is a different profile." },
  { key: "environment", source: "Production or Sandbox account", target: "Production or Sandbox account", note: "Keep environments separate. Leave null when unknown and ask the merchant or provider." },
] as const;

export const customerMappingSources: GuideLink[] = [
  { label: "Authorize.net: Customer Profiles API reference", url: "https://developer.authorize.net/api/reference/index.html#customer-profiles" },
  { label: "Cybersource: List payment instruments for a customer", url: "https://developer.cybersource.com/docs/cybs/en-us/tms/developer/all/rest/tms/tms-cust-tkn/tms-cust-pi-tkn/tms-manage-cust-pi-tkn/tms-cust-pi-tkn-retrieve-mult-intro.md" },
];

export const hasCustomerMapping = (guideId: string) => ["cim-tokens", "stored-data-plan", "acq-stored-data", "int-stored-data"].includes(guideId);

/** Blank, non-sensitive worksheet only. Unknown values stay null, never invented credentials or tokens. */
export function buildCustomerMappingTemplate() {
  return {
    format: "customer-profile-token-mapping",
    formatVersion: 1,
    purpose: "Non-sensitive mapping worksheet only; not a card-data export, TMS API request or automatic transfer.",
    environment: null,
    merchantScope: { authnetAccountReference: null, vasTransactingMerchantId: null },
    manualMoveConfirmed: false,
    mappings: [{
      authnet: { customerProfileId: null, customerPaymentProfileId: null },
      tms: { customerTokenId: null, customerPaymentInstrumentId: null, instrumentIdentifierId: null },
      verification: { status: "needs-confirmation", confirmedBy: null, confirmedAt: null },
    }],
    instructions: [
      "Use one file per merchant and environment; environment must be Production or Sandbox once confirmed.",
      "Duplicate the mapping row for each payment profile. Preserve identifiers as strings, including leading zeroes.",
      "Fill only identifiers confirmed by the merchant or provider after the manual per-merchant move.",
      "Leave values null and status needs-confirmation when not shown. Do not guess or match cards by list position.",
      "Mark verified only after merchant scope, customer ownership and payment instrument association are checked. Set manualMoveConfirmed only after provider confirmation.",
      "Do not add full card numbers, security codes, bank account details, credentials, customer names, emails or addresses.",
      "Keep completed files in your own access-controlled records. This app never reads or saves your completed mappings.",
      "Import on My move can reopen the guide from the surrounding app blueprint, but does not import, edit or validate mapping rows.",
    ],
    fieldReference: customerMappingFields,
    sources: customerMappingSources,
  };
}
