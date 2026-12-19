import type { GuideLink } from "./types";

export interface ApiCrosswalkTask {
  id: string;
  title: string;
  mappingIds: string[];
  authnet: { endpoint: string; payload: object };
  vas: { endpoint: string; payload: object };
  fields: { from: string; to: string; note: string }[];
  caution: string;
}
const amount = { totalAmount: "21.00", currency: "USD" };
const card = { number: "4111111111111111", expirationMonth: "12", expirationYear: "2031" };
const authnetPayment = { creditCard: { cardNumber: "4111111111111111", expirationDate: "2031-12" } };
const anet = (transactionRequest: object) => ({ endpoint: "POST https://apitest.authorize.net/xml/v1/request.api", payload: { createTransactionRequest: { merchantAuthentication: { name: "YOUR_SANDBOX_LOGIN_ID", transactionKey: "YOUR_SANDBOX_TRANSACTION_KEY" }, refId: "ORDER-123", transactionRequest } } });
const paymentFields = [
  { from: "amount", to: "orderInformation.amountDetails.totalAmount", note: "Send the server-calculated total as a decimal string; set currency explicitly." },
  { from: "refId / order.invoiceNumber", to: "clientReferenceInformation.code", note: "Choose a stable operation reference; it is not an automatic duplicate-charge safeguard." },
  { from: "transactionResponse.transId", to: "id", note: "Store both providers’ identifiers separately. Follow-up requests need the new provider’s identifier." },
];
export const apiCrosswalkTasks: ApiCrosswalkTask[] = [
  ...([false, true] as const).map((capture): ApiCrosswalkTask => ({
    id: capture ? "sale" : "authorize", title: capture ? "Authorize and capture a payment" : "Authorize now, capture later", mappingIds: ["aim", "xml-json"],
    authnet: anet({ transactionType: capture ? "authCaptureTransaction" : "authOnlyTransaction", amount: "21.00", payment: authnetPayment, order: { invoiceNumber: "ORDER-123" } }),
    vas: { endpoint: "POST /pts/v2/payments", payload: { clientReferenceInformation: { code: "ORDER-123" }, processingInformation: { capture }, paymentInformation: { card }, orderInformation: { amountDetails: amount, billTo: { firstName: "Jane", lastName: "Smith", address1: "123 Main St", locality: "Seattle", administrativeArea: "WA", postalCode: "98101", country: "US", email: "jane@example.com" } } } },
    fields: [...paymentFields, { from: "transactionType", to: "processingInformation.capture", note: capture ? "true requests capture with authorization; settlement is still a later event." : "false requests authorization only; capture before the authorization expires." }],
    caution: "Sandbox cards only. Prefer Unified Checkout or Flex Microform tokens for browser checkout; raw-card examples do not establish your Payment Card Industry compliance scope. Advanced Integration Method (AIM) x_ fields require a rewrite, not a renamed payload.",
  })),
  { id: "capture", title: "Capture an existing authorization", mappingIds: ["aim", "xml-json"], authnet: anet({ transactionType: "priorAuthCaptureTransaction", amount: "21.00", refTransId: "ANET_AUTHORIZATION_ID" }), vas: { endpoint: "POST /pts/v2/payments/VAS_AUTHORIZATION_ID/captures", payload: { clientReferenceInformation: { code: "ORDER-123-CAPTURE" }, orderInformation: { amountDetails: amount } } }, fields: [...paymentFields, { from: "refTransId", to: "authorization identifier in the endpoint", note: "Use the authorization response id, not an Authorize.net identifier." }], caution: "A PENDING capture is not proof of settlement. Save its own identifier and reconcile later through search and reports." },
  { id: "refund", title: "Refund a captured payment", mappingIds: ["aim", "xml-json"], authnet: anet({ transactionType: "refundTransaction", amount: "21.00", payment: { creditCard: { cardNumber: "1111", expirationDate: "XXXX" } }, refTransId: "ANET_SETTLED_TRANSACTION_ID" }), vas: { endpoint: "POST /pts/v2/payments/VAS_CAPTURE_ID/refunds", payload: { orderInformation: { amountDetails: amount } } }, fields: [...paymentFields, { from: "refTransId + card last four", to: "capture identifier in the endpoint", note: "Use the original captured payment’s identifier; keep each refund’s returned identifier." }], caution: "Refund on the provider that took the payment. An Authorize.net transaction cannot be refunded through Visa Acceptance. A PENDING refund must be reconciled before declaring money returned." },
  { id: "void", title: "Cancel before settlement", mappingIds: ["aim", "xml-json"], authnet: anet({ transactionType: "voidTransaction", refTransId: "ANET_UNSETTLED_TRANSACTION_ID" }), vas: { endpoint: "POST /pts/v2/captures/VAS_CAPTURE_ID/voids", payload: { clientReferenceInformation: { code: "ORDER-123-VOID" } } }, fields: [{ from: "refTransId", to: "capture identifier in the endpoint", note: "This example voids a capture. An authorization-only hold instead uses POST /pts/v2/payments/{id}/reversals with reversal amount details; these are different operations." }], caution: "Use the response’s available action links and current operation documentation. After settlement use a refund, not a void; availability depends on processor and transaction state." },
  { id: "saved-card", title: "Charge an existing saved customer", mappingIds: ["cim"], authnet: anet({ transactionType: "authCaptureTransaction", amount: "21.00", profile: { customerProfileId: "ANET_CUSTOMER_PROFILE_ID", paymentProfile: { paymentProfileId: "ANET_PAYMENT_PROFILE_ID" } } }), vas: { endpoint: "POST /pts/v2/payments", payload: { clientReferenceInformation: { code: "ORDER-123" }, processingInformation: { capture: true }, paymentInformation: { customer: { id: "VAS_CUSTOMER_TOKEN_ID" } }, orderInformation: { amountDetails: amount } } }, fields: [{ from: "customerProfileId / paymentProfileId", to: "paymentInformation.customer.id", note: "Use the new Token Management Service customer token and its intended default payment method, or the supported explicit instrument flow. Old profile identifiers cannot be sent here." }], caution: "This charges an already-created customer token; it does not export or import saved cards. Complete the secure provider-to-provider move, token mapping and merchant-isolation checks first. Simple Object Access Protocol (SOAP) wrappers must be rewritten." },
  { id: "search", title: "Find payments for reconciliation", mappingIds: ["reporting-api"], authnet: { endpoint: "POST https://apitest.authorize.net/xml/v1/request.api", payload: { getTransactionListRequest: { merchantAuthentication: { name: "YOUR_SANDBOX_LOGIN_ID", transactionKey: "YOUR_SANDBOX_TRANSACTION_KEY" }, batchId: "ANET_BATCH_ID", paging: { limit: 100, offset: 1 } } } }, vas: { endpoint: "POST /tss/v2/searches", payload: { query: "clientReferenceInformation.code:ORDER-123", sort: "id:asc,submitTimeUtc:asc", limit: 100, offset: 0 } }, fields: [{ from: "batchId", to: "query", note: "This is an order lookup, not an equivalent settlement-batch report. Rebuild finance reports separately." }, { from: "paging.offset", to: "offset", note: "Authorize.net paging begins at 1; Transaction Search offsets begin at 0. Handle every page." }], caution: "Scope queries to the correct merchant credentials. A search response or an authorization does not prove bank funding; reconcile against completed reports and deposits." },
];
export interface StatusMapping { id: string; authnet: string; vas: string; meaning: string; action: string }
export const statusMappings: StatusMapping[] = [
  { id: "approved", authnet: 'transactionResponse.responseCode = "1"', vas: "AUTHORIZED", meaning: "Authorization accepted, not necessarily captured or settled.", action: "Persist id and the requested operation. Capture only if not already requested; reconcile settlement separately." },
  { id: "declined", authnet: 'transactionResponse.responseCode = "2"', vas: "DECLINED", meaning: "Payment declined; reasons are not a numeric one-to-one translation.", action: "Read errorInformation.reason and processorInformation. Ask for another payment method; do not blindly retry." },
  { id: "error", authnet: 'transactionResponse.responseCode = "3"; errors[].errorCode', vas: "INVALID_REQUEST / errorInformation.reason / details", meaning: "Request validation or processing error; one Authorize.net category covers several Visa outcomes.", action: "Correct validation errors. For timeout or unknown outcomes, look up the operation before retrying." },
  { id: "review", authnet: 'transactionResponse.responseCode = "4"', vas: "AUTHORIZED_PENDING_REVIEW / PENDING_REVIEW", meaning: "Review required; whether funds were authorized matters.", action: "Hold fulfillment. Preserve authorization state and follow the configured review workflow; do not recharge." },
  { id: "pending", authnet: "Approved capture or refund awaiting settlement", vas: "PENDING", meaning: "Operation accepted for further processing; not final settlement.", action: "Track the capture or refund identifier and reconcile its final state. Do not repeat an accepted operation." },
];
export const transportMappings = [
  { code: "200 / 201", meaning: "Request returned successfully or created an operation; inspect the body status, not just the transport code." },
  { code: "400 / 422", meaning: "Invalid request or unprocessable data. Inspect error details and correct the input before resubmitting." },
  { code: "401 / 403", meaning: "Authentication or access failure. Check environment, signing credentials, merchant scope and product permissions." },
  { code: "404", meaning: "Resource not found. Check the endpoint and identifier in the correct merchant and environment." },
  { code: "429", meaning: "Rate limited. Honor Retry-After when present; use bounded backoff and confirm payment outcome before retrying." },
  { code: "5xx / timeout", meaning: "Outcome may be unknown. Investigate transaction state first; never infer that no charge occurred." },
];
/** Semantic handling pairs, not equivalent numeric codes or guaranteed reason strings. */
export const errorCodeMappings = [
  { code: "E00003", meaning: "Request parsing error", vas: "Request validation error: inspect errorInformation and field details", action: "Correct the request shape and content type; do not retry unchanged." },
  { code: "E00007 / 13", meaning: "Invalid authentication or inactive account", vas: "Authentication/access failure: inspect HTTP status and error body", action: "Check credentials, environment and merchant activation. Never expose secrets in support logs." },
  { code: "6 / 7", meaning: "Invalid card number or expiration date", vas: "Card-field validation failure: inspect the reported field and reason", action: "Correct the payment input or request a fresh checkout token; do not map a numeric code directly." },
  { code: "8", meaning: "Expired card", vas: "Expiration-related decline or validation reason", action: "Request an updated payment method. Do not repeatedly charge an expired card." },
  { code: "11", meaning: "Duplicate transaction submitted", vas: "Duplicate/unknown-outcome investigation; no automatic equivalent", action: "Look up the previous operation before retrying. A client reference alone does not guarantee idempotency." },
];
export const responseExamples = {
  authnet: { messages: { resultCode: "Ok" }, transactionResponse: { responseCode: "1", transId: "ANET_TRANSACTION_ID", authCode: "EXAMPLE" } },
  vas: { id: "VAS_AUTHORIZATION_ID", status: "AUTHORIZED", clientReferenceInformation: { code: "ORDER-123" } },
};
export const crosswalkSources: GuideLink[] = [
  { label: "Authorize.net payment transaction reference", url: "https://developer.authorize.net/api/reference/index.html#payment-transactions" },
  { label: "Authorize.net response codes", url: "https://developer.authorize.net/api/reference/responseCodes.html" },
  { label: "Visa Acceptance for SMB: integration, authorization, capture and refund", url: "https://docs.visaacceptance.com/smb/experience/merchant/get-started/rest-sdk/sdk-integration/" },
  { label: "Visa Acceptance for SMB: Transaction Search", url: "https://docs.visaacceptance.com/smb/experience/merchant/reporting-txn-details/transaction-search/api/transaction-search-txn-search/" },
  { label: "Authorize.net API reference: JSON and XML request formats", url: "https://developer.authorize.net/api/reference/index.html" },
  { label: "Visa Acceptance: REST API authentication (HTTP Signature and JSON Web Token)", url: "https://developer.cybersource.com/docs/cybs/en-us/platform/developer/all/rest/rest-getting-started/restgs-http-message-intro.html" },
  { label: "Official payment response model and status values", url: "https://github.com/CyberSource/cybersource-rest-client-java/blob/master/src/main/java/Model/PtsV2PaymentsPost201Response.java" },
];
const escapeXml = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Authorize.net accepts the same request as XML; element order matters in both formats, so keys keep the schema order. */
export function toAuthnetXml(payload: object): string {
  const render = (key: string, value: unknown, depth: number, root = false): string => {
    const pad = "  ".repeat(depth);
    const open = root ? `<${key} xmlns="AnetApi/xml/v1/schema/AnetApiSchema.xsd">` : `<${key}>`;
    if (value !== null && typeof value === "object") return `${pad}${open}\n${Object.entries(value).map(([k, v]) => render(k, v, depth + 1)).join("\n")}\n${pad}</${key}>`;
    return `${pad}${open}${escapeXml(String(value))}</${key}>`;
  };
  return `<?xml version="1.0" encoding="utf-8"?>\n${Object.entries(payload).map(([k, v]) => render(k, v, 0, true)).join("\n")}`;
}
export interface AuthHeaderRow { topic: string; authnet: string; vas: string; action: string }
/** How credentials and headers change. Visa Acceptance signing values are computed per request by the official SDK. */
export const authHeaderMappings: AuthHeaderRow[] = [
  { topic: "Where credentials go", authnet: "Inside the request body: merchantAuthentication.name (API Login ID) and transactionKey", vas: "In HTTP headers only; the body carries no credentials", action: "Remove merchantAuthentication from payloads and move credentials to server-side secret storage." },
  { topic: "Credential type", authnet: "API Login ID + Transaction Key", vas: "HTTP Signature: merchant ID + REST shared secret key ID + shared secret; or JSON Web Token signed with a P12 certificate", action: "Create new keys in each Visa Acceptance environment. Authorize.net keys cannot be reused." },
  { topic: "Endpoint", authnet: "One endpoint for every call: https://apitest.authorize.net/xml/v1/request.api (production https://api.authorize.net/xml/v1/request.api); the root element names the operation", vas: "Resource paths per operation on https://apitest.visaacceptance.com (production https://api.visaacceptance.com)", action: "Route each operation to its own method and path instead of switching on the root element." },
  { topic: "Content-Type", authnet: "application/json or text/xml", vas: "application/json;charset=utf-8", action: "XML integrations must move to JSON; there is no XML request option." },
  { topic: "Merchant header", authnet: "None (merchant identified by the body credentials)", vas: "v-c-merchant-id: YOUR_MERCHANT_ID", action: "Send the transacting merchant ID; partners send each merchant's ID, never a shared default." },
  { topic: "Date header", authnet: "None", vas: "v-c-date: current time in RFC 7231 format (for example Sat, 12 Dec 2026 19:55:00 GMT)", action: "Keep server clocks synchronised; stale dates are rejected." },
  { topic: "Host header", authnet: "Set by the HTTP client", vas: "host: apitest.visaacceptance.com (signed, so it must match the target)", action: "Sign with the same host you call." },
  { topic: "Body digest", authnet: "None", vas: "digest: SHA-256=BASE64_OF_SHA256_OF_BODY (POST, PUT and PATCH)", action: "Hash the exact bytes you send; reformatting the body after signing breaks the signature." },
  { topic: "Signature", authnet: "None", vas: 'signature: keyid="KEY_ID", algorithm="HmacSHA256", headers="host v-c-date request-target digest v-c-merchant-id", signature="BASE64_HMAC"', action: "Let the official SDK build it; never sign in the browser." },
  { topic: "JSON Web Token option", authnet: "Not applicable", vas: "Authorization: Bearer SIGNED_JWT (P12 certificate, body digest inside the token)", action: "Pick HTTP Signature or JSON Web Token per integration and document it." },
  { topic: "Response quirks", authnet: "JSON responses may start with a byte order mark; HTTP 200 even when messages.resultCode is Error", vas: "Status in the HTTP code and body status; v-c-correlation-id response header for support", action: "Remove byte-order-mark handling; log the correlation ID, never the signature or secret." },
];
export const exampleVasHeaders = [
  "POST /pts/v2/payments HTTP/1.1",
  "host: apitest.visaacceptance.com",
  "content-type: application/json;charset=utf-8",
  "v-c-merchant-id: YOUR_MERCHANT_ID",
  "v-c-date: Sat, 12 Dec 2026 19:55:00 GMT",
  "digest: SHA-256=BASE64_OF_SHA256_OF_BODY",
  'signature: keyid="YOUR_KEY_ID", algorithm="HmacSHA256", headers="host v-c-date request-target digest v-c-merchant-id", signature="BASE64_HMAC"',
].join("\n");
export const exampleAuthnetHeaders = ["POST /xml/v1/request.api HTTP/1.1", "host: apitest.authorize.net", "content-type: application/json", "", "(credentials travel in merchantAuthentication inside the body)"].join("\n");
export function crosswalkForMapping(mappingId: string): ApiCrosswalkTask | undefined { return apiCrosswalkTasks.find(task => task.mappingIds.includes(mappingId)); }
export function filterCrosswalk(query: string): ApiCrosswalkTask[] {
  const term = query.trim().toLowerCase();
  return apiCrosswalkTasks.filter(task => JSON.stringify(task).toLowerCase().includes(term));
}
/** Message-level encryption (MLE): the JSON body itself is encrypted as a JSON Web Encryption object, on top of transport encryption. Source: Cybersource REST getting started, Enable Message-Level Encryption. */
export const mleMappings: AuthHeaderRow[] = [
  { topic: "Body encryption", authnet: "None; the body is protected only by transport encryption (TLS)", vas: "Optional or required per API: the JSON request is encrypted as a JSON Web Encryption (JWE) object", action: "Check which APIs your account requires MLE on; build and test the plain JSON payload first, then encrypt it." },
  { topic: "Request body shape", authnet: "Plain JSON or XML request", vas: '{ "encryptedRequest": "COMPACT_JWE" }', action: "Wrap the encrypted payload; the field names you mapped above live inside the JWE, not in the HTTP body." },
  { topic: "Authentication", authnet: "API Login ID + Transaction Key in the body", vas: "JSON Web Token: Authorization: Bearer SIGNED_JWT, signed with your P12 certificate (or shared secret key pair); the digest covers the encrypted body", action: "Use JSON Web Token messaging for MLE and compute the digest after encryption." },
  { topic: "Keys and certificates", authnet: "None", vas: "Signing certificate (P12 or REST certificate), Visa Acceptance MLE request public certificate, and your REST – API Response MLE key", action: "Create the Response MLE key in the same portfolio or merchant account as your signing key; store private keys server-side only." },
  { topic: "Token fields", authnet: "Not applicable", vas: "JWT payload adds v-c-response-mle-kid (from the Response MLE certificate) alongside digest, digestAlgorithm, iat, exp, jti, request-host, request-method, request-resource-path, v-c-jwt-version and v-c-merchant-id", action: "Follow the current JSON Web Token construction rules; Visa Acceptance requires the updated construction by March 2027." },
  { topic: "Response body shape", authnet: "Plain JSON or XML response", vas: '{ "encryptedResponse": "COMPACT_JWE" } decrypted with your Response MLE private key (alg RSA-OAEP-256)', action: "Decrypt before parsing status or IDs; log only decrypted, non-sensitive fields." },
  { topic: "Easiest path", authnet: "Not applicable", vas: "The official REST client software development kits encrypt and decrypt automatically (for example useMLEGlobally or a per-operation map)", action: "Prefer the SDK switch over a custom JWE implementation." },
];
export const exampleMleRequest = ["POST /pts/v2/payments HTTP/1.1", "host: apitest.visaacceptance.com", "content-type: application/json;charset=utf-8", "authorization: Bearer SIGNED_JWT_WITH_DIGEST_AND_V_C_RESPONSE_MLE_KID", "", '{ "encryptedRequest": "eyJhbGciOiJSU0EtT0FFUC0yNTYi...COMPACT_JWE" }'].join("\n");
export const exampleMleResponse = ['{ "encryptedResponse": "eyJhbGciOiJSU0EtT0FFUC0yNTYi...COMPACT_JWE" }', "", "// after decrypting with your Response MLE private key:", '{ "id": "VAS_AUTHORIZATION_ID", "status": "AUTHORIZED" }'].join("\n");
crosswalkSources.push({ label: "Visa Acceptance: enable message-level encryption (MLE)", url: "https://developer.cybersource.com/docs/cybs/en-us/platform/developer/all/rest/rest-getting-started/restgs-jwt-message-intro/restgs-mle-intro.html" });
export interface MleFieldTrace { authnetJson: string; authnetXml: string; vasField: string; encryptedAt: string; direction: "request" | "response" }
const toXmlPath = (path: string) => path.split(" / ").map(p => p.split(".").map(seg => `<${seg}>`).join("")).join(" / ");
/** Pure trace of each crosswalk field through encryption: same plain JSON field names, sealed inside the encrypted body. */
export function mleFieldTrace(task: ApiCrosswalkTask): MleFieldTrace[] {
  const rows: MleFieldTrace[] = [{ authnetJson: "merchantAuthentication.name / transactionKey", authnetXml: "<merchantAuthentication><name> / <transactionKey>", vasField: "(removed from body)", encryptedAt: "Authorization: Bearer token header (signed, not encrypted); v-c-response-mle-kid names your response key", direction: "request" }];
  for (const f of task.fields) {
    const response = f.from.startsWith("transactionResponse") || f.to === "id" || f.to === "status";
    rows.push({ authnetJson: f.from, authnetXml: toXmlPath(f.from), vasField: f.to, encryptedAt: response ? `encryptedResponse → decrypt with your response key → ${f.to}` : `encryptedRequest → decrypt (Visa Acceptance side) → ${f.to}`, direction: response ? "response" : "request" });
  }
  rows.push({ authnetJson: "messages.resultCode", authnetXml: "<messages><resultCode>", vasField: "status", encryptedAt: "encryptedResponse → decrypt → status (HTTP status code stays readable)", direction: "response" });
  return rows;
}

/** Official Cybersource Developer Center reference sections; Visa Acceptance uses the same REST operations. */
export const apiReferenceLinks = {
  flexMicroform: "https://developer.cybersource.com/api-reference-assets/index.html#flex-microform",
  unifiedCheckout: "https://developer.cybersource.com/api-reference-assets/index.html#unified-checkout",
  invoicing: "https://developer.cybersource.com/api-reference-assets/index.html#invoicing",
  payByLink: "https://developer.cybersource.com/api-reference-assets/index.html#pay-by-link",
  reporting: "https://developer.cybersource.com/api-reference-assets/index.html#reporting",
  transactionSearch: "https://developer.cybersource.com/api-reference-assets/index.html#transaction-search",
  authnetReporting: "https://developer.authorize.net/api/reference/index.html#transaction-reporting",
} as const;

export type ReportingFit = "Direct" | "Close" | "Different shape" | "No direct equivalent";
export interface ReportingFunctionMapping { id: string; authnet: string; purpose: string; vas: string[]; fit: ReportingFit; change: string }
/** Every Authorize.net Transaction Reporting call and where the same job is done on Visa Acceptance. Reference only: nothing is sent. */
export const reportingFunctionMappings: ReportingFunctionMapping[] = [
  { id: "transaction-details", authnet: "getTransactionDetailsRequest", purpose: "Full details of one transaction", vas: ["GET /tss/v2/transactions/{id}"], fit: "Direct", change: "Look up by the Visa Acceptance request identifier returned when the payment was made. An Authorize.net transId will not be found, so keep old lookups pointed at Authorize.net for history." },
  { id: "customer-transactions", authnet: "getTransactionListForCustomerRequest", purpose: "Transactions for one saved customer or payment profile", vas: ["POST /tss/v2/searches"], fit: "Close", change: "Search with query paymentInformation.customer.customerId:NEW_CUSTOMER_ID, or buyerInformation.merchantCustomerId for your own customer number. Use the new customer identifier created when saved customers were moved, not customerProfileId." },
  { id: "transaction-list", authnet: "getTransactionListRequest", purpose: "Transactions inside one settled batch", vas: ["POST /tss/v2/searches", "GET /tss/v2/searches/{searchId}", "GET /reporting/v3/report-downloads"], fit: "Different shape", change: "There is no batch identifier to pass. Search by time, for example submitTimeUtc:[NOW/DAY-1DAY TO NOW/DAY}, or by your order reference, and page with offset and limit (default 20, maximum 2500). For a full day in one file, download a daily transaction report instead." },
  { id: "unsettled-list", authnet: "getUnsettledTransactionListRequest", purpose: "Recent transactions not yet settled", vas: ["POST /tss/v2/searches"], fit: "Different shape", change: "There is no unsettled-only list. Search a recent time range and read each result's status and applications to see what is still waiting for capture or settlement." },
  { id: "settled-batches", authnet: "getSettledBatchListRequest", purpose: "Settled batches in a date range", vas: ["GET /reporting/v3/payment-batch-summaries?startTime=…&endTime=…"], fit: "Close", change: "Ask by start and end time and receive summary totals for that range rather than one row per batch identifier. Match to bank deposits by date and amount; check the returned fields in sandbox." },
  { id: "batch-statistics", authnet: "getBatchStatisticsRequest", purpose: "Totals for one batch by card type", vas: ["GET /reporting/v3/payment-batch-summaries", "GET /reporting/v3/report-downloads"], fit: "Different shape", change: "No lookup by batch identifier. Request the summary for the settlement day, or download the Payment Batch Detail report when you need each transaction behind the total." },
  { id: "account-updater", authnet: "getAUJobSummaryRequest / getAUJobDetailsRequest", purpose: "Monthly Account Updater card changes", vas: ["GET /accountupdater/v1/batches/{batchId}/status", "GET /accountupdater/v1/batches/{batchId}/report"], fit: "Different shape", change: "Updates are read per batch rather than per month, and only for saved cards held on Visa Acceptance. Confirm with Visa Acceptance whether Account Updater applies to your account before rewriting this job." },
  { id: "merchant-details", authnet: "getMerchantDetailsRequest", purpose: "Account setup: processors, currencies, payment methods", vas: ["Visa Acceptance for SMB Portal settings"], fit: "No direct equivalent", change: "No single reporting call returns account setup. Read it in the portal and keep it in your own configuration; partners can read organization details with GET /oms/v1/organizations." },
];
/** Reporting options with no Authorize.net call behind them: new choices, not translations. */
export const reportingAdditions = [
  { operation: "PUT /reporting/v3/report-subscriptions", use: "Schedule a standard or custom report to be produced daily, weekly or monthly." },
  { operation: "GET /reporting/v3/reports", use: "List the reports that are ready for a time range." },
  { operation: "GET /reporting/v3/report-downloads?reportDate=…&reportName=…", use: "Download one day's report file by name." },
  { operation: "POST /reporting/v3/reports", use: "Request a one-time report for a chosen time range and field list." },
  { operation: "GET /reporting/v3/purchase-refund-details", use: "Purchases and refunds as settled, for matching against deposits." },
  { operation: "GET /reporting/v3/net-fundings", use: "Funding totals for a time range." },
  { operation: "GET /reporting/v3/chargeback-details · GET /reporting/v3/retrieval-details", use: "Disputes and retrieval requests for a time range." },
];
export const reportingSources: GuideLink[] = [
  { label: "Authorize.net: Transaction Reporting reference", url: apiReferenceLinks.authnetReporting },
  { label: "Cybersource Developer Center: Reporting reference", url: apiReferenceLinks.reporting },
  { label: "Cybersource Developer Center: Transaction Search reference", url: apiReferenceLinks.transactionSearch },
  { label: "Visa Acceptance for SMB: Transaction Search query fields", url: "https://docs.visaacceptance.com/smb/experience/merchant/reporting-txn-details/transaction-search/api/transaction-search-txn-search/" },
];
crosswalkSources.push(...reportingSources.slice(0, 3));
