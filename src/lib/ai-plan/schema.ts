import { z } from "zod";
import { expandAbbreviations } from "@/lib/migration/terminology";

/** What a planner tells us about their current Authorize.net setup. */
export const setupSchema = z.object({
  track: z.enum(["merchant", "acquirer", "integrator"]),
  arb: z.enum(["none", "portal", "api", "both"]),
  arbCount: z.string().max(40),
  cim: z.enum(["none", "portal", "api", "both"]),
  cimCount: z.string().max(40),
  portal: z.array(z.enum(["vt", "search", "reports", "users", "fraud", "invoicing"])).max(6),
  hosted: z.array(z.enum(["accept-hosted", "accept-ui", "accept-customer", "sim", "dpm", "payment-button", "payment-links"])).max(7),
  api: z.array(z.enum(["aim", "xml-json", "soap", "acceptjs", "webhooks", "reporting", "relay"])).max(7),
  /** Partner work: acquirer options start with "acq-", integrator options with "int-". */
  partner: z.array(z.enum([
    "acq-boarding-manual", "acq-boarding-api", "acq-reseller-portal", "acq-pricing", "acq-support", "acq-reporting",
    "int-per-merchant-keys", "int-solution-id", "int-plugin", "int-onboarding", "int-webhooks", "int-merchant-comms",
  ])).max(12),
  /** Merchant only: shopping cart or platform payments run through. */
  cart: z.enum(["shopify", "woocommerce", "opencart", "adobe-commerce", "salesforce", "other"]).optional(),
  merchants: z.string().max(40),
  deadline: z.string().max(80),
  notes: z.string().max(2000),
});
export type Setup = z.infer<typeof setupSchema>;

export interface PlanStep { priority: number; title: string; why: string; area: "portal" | "hosted" | "api" | "stored-data" | "portfolio"; effort: "Low" | "Medium" | "High"; /** Step-by-step guide to follow, in this track. */ guideId?: string | undefined }
export interface PlanRisk { level: "High" | "Medium" | "Low"; risk: string; mitigation: string }
export interface AiPlan { summary: string; steps: PlanStep[]; risks: PlanRisk[]; nextSteps: string[] }

export type AiPlanResult = { ok: true; plan: AiPlan } | { ok: false; error: string };


const usage = { none: "not used", portal: "used in the portal", api: "used through the API", both: "used in the portal and through the API" } as const;
const portalLabels: Record<Setup["portal"][number], string> = { vt: "Virtual Terminal", search: "transaction search", reports: "reports", users: "users and roles", fraud: "Advanced Fraud Detection Suite (AFDS) filters", invoicing: "invoicing" };
const hostedLabels: Record<Setup["hosted"][number], string> = { "accept-hosted": "Accept Hosted", "accept-ui": "Accept UI", "accept-customer": "Accept Customer", sim: "Server Integration Method (SIM)", dpm: "Direct Post Method (DPM)", "payment-button": "Payment Button / Simple Checkout", "payment-links": "payment or invoice links" };
const apiLabels: Record<Setup["api"][number], string> = { aim: "Advanced Integration Method (AIM)", "xml-json": "Authorize.net Extensible Markup Language (XML) or JavaScript Object Notation (JSON) API", soap: "Simple Object Access Protocol (SOAP) API", acceptjs: "Accept.js", webhooks: "webhooks or Silent Post", reporting: "Transaction Reporting API", relay: "Relay Response" };
const partnerLabels: Record<Setup["partner"][number], string> = {
  "acq-boarding-manual": "manual merchant boarding", "acq-boarding-api": "automated merchant boarding", "acq-reseller-portal": "Reseller Interface staff access", "acq-pricing": "pricing, fees and residuals", "acq-support": "first-line merchant support", "acq-reporting": "portfolio reporting",
  "int-per-merchant-keys": "per-merchant API Login identifiers and keys", "int-solution-id": "Authorize.net solution identifier", "int-plugin": "plugin or shopping cart extension", "int-onboarding": "in-app merchant sign-up", "int-webhooks": "webhooks for many merchants", "int-merchant-comms": "merchant communications",
};
const cartLabels: Record<NonNullable<Setup["cart"]>, string> = { shopify: "Shopify", woocommerce: "WooCommerce", opencart: "OpenCart", "adobe-commerce": "Adobe Commerce", salesforce: "Salesforce Commerce Cloud", other: "another cart or platform" };

/** Plain-text description of the setup for the model. Pure, so it is unit tested. */
export function describeSetup(s: Setup): string {
  const lines = [
    `Audience: ${{ merchant: "single merchant", acquirer: "acquiring partner managing a portfolio of merchants", integrator: "technology integrator partner whose software serves many merchants" }[s.track]}`,
    `Automated Recurring Billing (ARB): ${usage[s.arb]}${s.arb !== "none" && s.arbCount ? ` (about ${s.arbCount} subscriptions)` : ""}`,
    `Customer Information Manager (CIM) saved customers and cards: ${usage[s.cim]}${s.cim !== "none" && s.cimCount ? ` (about ${s.cimCount} profiles)` : ""}`,
    `Portal features used: ${s.portal.length ? s.portal.map((item) => portalLabels[item]).join(", ") : "none listed"}`,
    `Hosted integrations used: ${s.hosted.length ? s.hosted.map((item) => hostedLabels[item]).join(", ") : "none listed"}`,
    `API / direct integrations used: ${s.api.length ? s.api.map((item) => apiLabels[item]).join(", ") : "none listed"}`,
  ];
  if (s.track === "merchant" && s.cart) lines.push(`Shopping cart or platform: ${cartLabels[s.cart]}`);
  if (s.track !== "merchant" && s.partner.length) lines.push(`Partner work: ${s.partner.map((item) => partnerLabels[item]).join(", ")}`);
  if (s.track !== "merchant" && s.merchants) lines.push(`Merchants in portfolio: ${s.merchants}`);
  if (s.deadline) lines.push(`Target date: ${s.deadline}`);
  if (s.notes.trim()) lines.push(`Planner notes: ${s.notes.trim()}`);
  return expandAbbreviations(lines.join("\n"));
}

