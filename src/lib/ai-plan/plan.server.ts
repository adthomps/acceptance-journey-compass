import { describeSetup, type AiPlan, type AiPlanResult, type PlanRisk, type PlanStep, type Setup } from "./schema";

/**
 * Mock plan generator: a skeleton with no AI model. It builds a rule-based plan from the setup
 * so a model-backed generator can replace this function later without UI changes.
 */
export async function generateMovePlan(setup: Setup): Promise<AiPlanResult> {
  return { ok: true, plan: mockPlan(setup) };
}

export function mockPlan(s: Setup): AiPlan {
  const steps: Omit<PlanStep, "priority">[] = [];
  const risks: PlanRisk[] = [];
  const stored = s.cim !== "none" || s.arb !== "none";
  if (s.track === "integrator") steps.push({ title: "Choose the credential model and rebuild platform payment calls", why: "Every merchant on your platform depends on this rewrite.", area: "api", effort: "High" });
  if (s.track === "acquirer") steps.push({ title: "Agree the portfolio hierarchy and boarding approach", why: "Merchants must be boarded before anything else can move.", area: "portfolio", effort: "Medium" });
  if (stored) {
    steps.push({ title: "Request the saved card export early", why: "Saved cards move only through a secure provider-to-provider export and import, with weeks of lead time.", area: "stored-data", effort: "High" });
    risks.push({ level: "High", risk: "Saved cards cannot be copied or re-keyed.", mitigation: "Start the export request now and map old profile IDs to new tokens." });
  }
  if (s.arb !== "none") {
    steps.push({ title: "Group subscriptions into plans and schedule a freeze window", why: "ARB subscriptions are standalone; Visa Acceptance groups them under plans.", area: "stored-data", effort: "High" });
    risks.push({ level: "High", risk: "Double or missed charges at cutover.", mitigation: "Pause ARB before activating new subscriptions and reconcile the first cycle." });
  }
  const oldForms = s.hosted.filter((h) => h === "sim" || h === "dpm");
  if (s.hosted.length) {
    steps.push(oldForms.length
      ? { title: `Replace hosted forms (${oldForms.join(", ").toUpperCase()}) with Unified Checkout`, why: "Older hosted forms need replacing with a hosted checkout, not a port.", area: "hosted", effort: "Medium" }
      : { title: "Move hosted checkout to Unified Checkout", why: "Accept Hosted maps to Unified Checkout, which needs only a small server call.", area: "hosted", effort: "Medium" });
  }
  if (s.hosted.includes("payment-button") || s.hosted.includes("payment-links")) {
    steps.push({ title: "Recreate payment buttons and links with Pay by Link", why: "No code needed: share links, QR codes or HTML button code.", area: "hosted", effort: "Low" });
    risks.push({ level: "Medium", risk: "Old buttons, links and printed QR codes keep pointing to Authorize.net.", mitigation: "List every place they appear and replace them before closing Authorize.net." });
  }
  const legacy = s.api.filter((a) => a === "aim" || a === "soap");
  if (legacy.length) {
    steps.push({ title: `Rewrite older direct integrations (${legacy.join(", ").toUpperCase()})`, why: "These need a rewrite to the REST APIs, not a port.", area: "api", effort: "High" });
    risks.push({ level: "Medium", risk: "Rewrites take longer than expected.", mitigation: "Inventory every call in code before estimating." });
  }
  if (s.api.length) steps.push({ title: "Set up sandbox REST keys and rebuild API calls", why: "Request shapes, signing and response codes all change.", area: "api", effort: "Medium" });
  if (s.portal.length) steps.push({ title: "Set up the Visa Acceptance for SMB Portal", why: `Recreate ${s.portal.length} portal feature(s) you use today.`, area: "portal", effort: "Low" });
  steps.push({ title: "Test end to end, then cut over with a rollback plan", why: "Confirms payments, refunds and reports before going live.", area: s.api.length ? "api" : s.hosted.length ? "hosted" : "portal", effort: "Medium" });
  if (!risks.length) risks.push({ level: "Low", risk: "Staff unfamiliar with the new portal.", mitigation: "Train on search, refunds and voids before cutover." });
  return {
    summary: `Mock plan (no AI model) for: ${describeSetup(s).split("\n").slice(1, 3).join("; ")}.`,
    steps: steps.map((st, i) => ({ ...st, priority: i + 1 })),
    risks,
    nextSteps: ["List every Authorize.net feature and integration in use", stored ? "Contact both providers about the saved card export" : "Request Visa Acceptance sandbox access", "Pick a target cutover date"],
  };
}
