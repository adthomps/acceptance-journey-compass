import { z } from "zod";

/** What a planner tells us about their current Authorize.net setup. */
export const setupSchema = z.object({
  track: z.enum(["merchant", "partner"]),
  arb: z.enum(["none", "portal", "api", "both"]),
  arbCount: z.string().max(40),
  cim: z.enum(["none", "portal", "api", "both"]),
  cimCount: z.string().max(40),
  portal: z.array(z.enum(["vt", "search", "reports", "users", "fraud", "invoicing"])).max(6),
  api: z.array(z.enum(["aim", "xml-json", "soap", "sim", "dpm", "acceptjs", "accept-hosted", "webhooks", "reporting"])).max(9),
  merchants: z.string().max(40),
  deadline: z.string().max(80),
  notes: z.string().max(2000),
});
export type Setup = z.infer<typeof setupSchema>;

export interface PlanStep { priority: number; title: string; why: string; area: "portal" | "hosted" | "api" | "stored-data" | "portfolio"; effort: "Low" | "Medium" | "High" }
export interface PlanRisk { level: "High" | "Medium" | "Low"; risk: string; mitigation: string }
export interface AiPlan { summary: string; steps: PlanStep[]; risks: PlanRisk[]; nextSteps: string[] }

export type AiPlanResult = { ok: true; plan: AiPlan } | { ok: false; error: string };

/** JSON schema the model must follow (strict: every property required). */
export const planJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "steps", "risks", "nextSteps"],
  properties: {
    summary: { type: "string" },
    steps: { type: "array", items: { type: "object", additionalProperties: false, required: ["priority", "title", "why", "area", "effort"], properties: {
      priority: { type: "integer" }, title: { type: "string" }, why: { type: "string" },
      area: { type: "string", enum: ["portal", "hosted", "api", "stored-data", "portfolio"] },
      effort: { type: "string", enum: ["Low", "Medium", "High"] } } } },
    risks: { type: "array", items: { type: "object", additionalProperties: false, required: ["level", "risk", "mitigation"], properties: {
      level: { type: "string", enum: ["High", "Medium", "Low"] }, risk: { type: "string" }, mitigation: { type: "string" } } } },
    nextSteps: { type: "array", items: { type: "string" } },
  },
} as const;

const usage = { none: "not used", portal: "used in the portal", api: "used through the API", both: "used in the portal and through the API" } as const;

/** Plain-text description of the setup for the model. Pure, so it is unit tested. */
export function describeSetup(s: Setup): string {
  const lines = [
    `Audience: ${s.track === "partner" ? "partner / portfolio managing many merchants" : "single merchant"}`,
    `Recurring billing (ARB): ${usage[s.arb]}${s.arb !== "none" && s.arbCount ? ` (about ${s.arbCount} subscriptions)` : ""}`,
    `Saved customers and cards (CIM): ${usage[s.cim]}${s.cim !== "none" && s.cimCount ? ` (about ${s.cimCount} profiles)` : ""}`,
    `Portal features used: ${s.portal.length ? s.portal.join(", ") : "none listed"}`,
    `API and hosted integrations used: ${s.api.length ? s.api.join(", ") : "none listed"}`,
  ];
  if (s.track === "partner" && s.merchants) lines.push(`Merchants in portfolio: ${s.merchants}`);
  if (s.deadline) lines.push(`Target date: ${s.deadline}`);
  if (s.notes.trim()) lines.push(`Planner notes: ${s.notes.trim()}`);
  return lines.join("\n");
}

export const planInstructions = `You plan moves from Authorize.net to Visa Acceptance Solutions (Visa Acceptance for SMB Portal, Unified Checkout, Pay by Link, Invoicing, REST Payments API, Recurring Billing API, Token Management Service, webhooks, Merchant Boarding API for partners).
Write a prioritized move plan for the setup given. Rules:
- Say "move", never "migration".
- Saved cards (CIM) and subscriptions (ARB) are high risk: cards cannot be copied or re-keyed and move only by a secure provider-to-provider export and import with weeks of lead time; ARB subscriptions must be grouped under plans and recreated on moved tokens during a freeze window, avoiding double or missed charges. Put this early when used.
- Older integrations (AIM, SIM, DPM, SOAP) need a rewrite, not a port. Do not call them deprecated.
- For partners, add portfolio hierarchy, boarding and waves.
- Order steps by priority (1 = first). 4 to 10 steps, 3 to 8 risks, 3 to 6 concrete next steps for this week.
- Be concise and practical. Do not invent exact menu paths, URLs or prices.`;
