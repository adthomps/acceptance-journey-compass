import type { Audience } from "./types";
import { createAbbreviationExpander } from "./terminology";

export interface GlossaryTerm { authnet: string; vas: string; meaning: string; audience: Audience[] }

const all: Audience[] = ["merchant", "acquirer", "integrator"];
const partners: Audience[] = ["acquirer", "integrator"];

/** Authorize.net term → Visa Acceptance term. Confirm names with Visa Acceptance before publishing externally. */
export const glossary: GlossaryTerm[] = [
  { authnet: "Merchant Interface", vas: "Visa Acceptance for SMB Portal", meaning: "Where you take payments, search transactions, run reports and manage users.", audience: all },
  { authnet: "Virtual Terminal", vas: "Virtual Terminal (Payment Center)", meaning: "Key in a card payment by hand in the portal.", audience: all },
  { authnet: "Automated Recurring Billing (ARB)", vas: "Recurring Billing", meaning: "Subscriptions charged on a schedule.", audience: all },
  { authnet: "Customer Information Manager (CIM)", vas: "Token Management Service (TMS)", meaning: "Saved customers and cards stored as tokens.", audience: all },
  { authnet: "Accept Hosted", vas: "Unified Checkout", meaning: "A payment form hosted for you, embedded in your site.", audience: all },
  { authnet: "Accept Suite", vas: "Unified Checkout and Token Management Service", meaning: "Authorize.net's family of four options: Accept Hosted, Accept UI, Accept.js and Accept Customer.", audience: all },
  { authnet: "Accept.js", vas: "Unified Checkout", meaning: "Your own payment form, with card details swapped in the browser for a one-time token. Flex only when Unified Checkout cannot do the job shown in the code.", audience: all },
  { authnet: "Accept UI", vas: "Unified Checkout", meaning: "A hosted pop-up card form opened from a button on your page.", audience: all },
  { authnet: "Accept Customer", vas: "Unified Checkout with saved cards", meaning: "Hosted pages where customers manage their saved cards and addresses.", audience: all },
  { authnet: "Payment nonce (opaqueData)", vas: "Transient token", meaning: "A one-time stand-in for card details, used once to make a payment.", audience: all },
  { authnet: "Payment links / invoices", vas: "Pay by Link and Invoicing", meaning: "Send a customer a link, button or QR code to pay.", audience: all },
  { authnet: "API Login ID and Transaction Key", vas: "JWT: P12 certificate, shared secret key pair, or REST Client SDK", meaning: "Credentials your server uses to call the API with a JSON Web Token.", audience: all },
  { authnet: "Silent Post / Webhooks", vas: "Webhooks", meaning: "Messages sent to your server when something happens.", audience: all },
  { authnet: "Transaction Details API", vas: "Reporting API", meaning: "Pull transaction and settlement data into your systems.", audience: all },
  { authnet: "Advanced Fraud Detection Suite (AFDS)", vas: "Fraud management rules", meaning: "Rules that review or block risky payments.", audience: all },
  { authnet: "Sandbox account", vas: "Sandbox", meaning: "A separate account for testing with test cards only. The live environment is Production.", audience: all },
  { authnet: "Reseller Interface", vas: "Partner portfolio in the portal", meaning: "Where partners board and manage their merchants.", audience: partners },
  { authnet: "Solution ID", vas: "Partner Solution ID", meaning: "Identifies your software on every transaction.", audience: ["integrator"] },
  { authnet: "Merchant boarding", vas: "Merchant boarding (portal or API)", meaning: "Setting up a new merchant account under your portfolio.", audience: partners },
];

export const glossaryFor = (track: Audience): GlossaryTerm[] => glossary.filter((t) => t.audience.includes(track)).map((term) => {
  const expand = createAbbreviationExpander();
  return { ...term, authnet: expand(term.authnet), vas: expand(term.vas), meaning: expand(term.meaning) };
});
