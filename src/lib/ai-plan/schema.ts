import { z } from "zod";

/** What a planner tells us about their current Authorize.net setup. */
export const setupSchema = z.object({
  track: z.enum(["merchant", "acquirer", "integrator"]),
  arb: z.enum(["none", "portal", "api", "both"]),
  arbCount: z.string().max(40),
  cim: z.enum(["none", "portal", "api", "both"]),
  cimCount: z.string().max(40),
  portal: z.array(z.enum(["vt", "search", "reports", "users", "fraud", "invoicing"])).max(6),
  hosted: z.array(z.enum(["accept-hosted", "sim", "dpm", "payment-button", "payment-links"])).max(5),
  api: z.array(z.enum(["aim", "xml-json", "soap", "acceptjs", "webhooks", "reporting"])).max(6),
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

/** Plain-text description of the setup for the model. Pure, so it is unit tested. */
export function describeSetup(s: Setup): string {
  const lines = [
    `Audience: ${{ merchant: "single merchant", acquirer: "acquiring partner managing a portfolio of merchants", integrator: "tech integrator partner whose software serves many merchants" }[s.track]}`,
    `Recurring billing (ARB): ${usage[s.arb]}${s.arb !== "none" && s.arbCount ? ` (about ${s.arbCount} subscriptions)` : ""}`,
    `Saved customers and cards (CIM): ${usage[s.cim]}${s.cim !== "none" && s.cimCount ? ` (about ${s.cimCount} profiles)` : ""}`,
    `Portal features used: ${s.portal.length ? s.portal.join(", ") : "none listed"}`,
    `Hosted integrations used: ${s.hosted.length ? s.hosted.join(", ") : "none listed"}`,
    `API / direct integrations used: ${s.api.length ? s.api.join(", ") : "none listed"}`,
  ];
  if (s.track === "merchant" && s.cart) lines.push(`Shopping cart or platform: ${s.cart}`);
  if (s.track !== "merchant" && s.partner.length) lines.push(`Partner work: ${s.partner.join(", ")}`);
  if (s.track !== "merchant" && s.merchants) lines.push(`Merchants in portfolio: ${s.merchants}`);
  if (s.deadline) lines.push(`Target date: ${s.deadline}`);
  if (s.notes.trim()) lines.push(`Planner notes: ${s.notes.trim()}`);
  return lines.join("\n");
}

