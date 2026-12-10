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
  const has = (v: Setup["partner"][number]) => s.track !== "merchant" && s.partner.includes(v);
  const count = s.merchants ? `about ${s.merchants}` : "your";
  if (s.track === "acquirer") {
    steps.push({ title: "Agree the portfolio hierarchy and boarding approach", why: "Merchants must be boarded before anything else can move.", area: "portfolio", effort: "Medium" });
    if (has("acq-boarding-api")) steps.push({ title: "Rebuild automated boarding on the Merchant Boarding API", why: "Your Authorize.net boarding calls do not carry over.", area: "portfolio", effort: "High" });
    if (has("acq-boarding-manual")) steps.push({ title: "Set up manual boarding and underwriting in partner access", why: "Your team needs the new forms and approval flow before the first wave.", area: "portfolio", effort: "Medium" });
    if (has("acq-pricing")) {
      steps.push({ title: "Recreate pricing, fees and residual reports", why: "Buy rates and residuals must match before merchants move.", area: "portfolio", effort: "Medium" });
      risks.push({ level: "Medium", risk: "Residuals or merchant fees change unexpectedly.", mitigation: "Reconcile one month of residuals side by side." });
    }
    if (has("acq-reseller-portal")) steps.push({ title: "Give your staff partner access and roles", why: "Replace Reseller Interface logins with delegated partner roles.", area: "portfolio", effort: "Low" });
    if (has("acq-reporting")) steps.push({ title: "Rebuild portfolio reporting", why: "Cross-merchant reports and exports are set up differently.", area: "portfolio", effort: "Medium" });
    if (has("acq-support")) steps.push({ title: "Prepare merchant support scripts and training", why: "Merchants will call you first about the new portal.", area: "portfolio", effort: "Low" });
  }
  if (s.track === "integrator") {
    steps.push({ title: "Choose the credential model and rebuild platform payment calls", why: "Every merchant on your platform depends on this rewrite.", area: "api", effort: "High" });
    if (has("int-per-merchant-keys")) {
      steps.push({ title: "Replace per-merchant API Login IDs with partner credentials", why: "Collecting a key from each merchant does not scale to the move.", area: "api", effort: "High" });
      risks.push({ level: "High", risk: "Payments routed to the wrong merchant account.", mitigation: "Map every merchant ID to its new account and test with a pilot group." });
    }
    if (has("int-solution-id")) steps.push({ title: "Register your solution identifier", why: "Replaces the Authorize.net solution ID so transactions are credited to you.", area: "api", effort: "Low" });
    if (has("int-plugin")) steps.push({ title: "Ship a new plugin or cart extension version", why: "Merchants must upgrade before they can switch.", area: "api", effort: "High" });
    if (has("int-onboarding")) steps.push({ title: "Rebuild in-app merchant sign-up and connection", why: "New merchants need to connect Visa Acceptance from your software.", area: "portfolio", effort: "Medium" });
    if (has("int-webhooks")) steps.push({ title: "Move webhooks to per-merchant Visa Acceptance notifications", why: "Event names and payloads change.", area: "api", effort: "Medium" });
    if (has("int-merchant-comms")) steps.push({ title: "Plan merchant communications for each wave", why: "Merchants need dates, steps and what changes for them.", area: "portfolio", effort: "Low" });
  }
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
  if (s.track !== "merchant") {
    steps.push({ title: "Run a pilot with a few merchants", why: "Prove the move before rolling out.", area: "portfolio", effort: "Medium" });
    steps.push({ title: `Roll out ${count} merchants in waves`, why: "Waves limit the impact of any issue.", area: "portfolio", effort: "Medium" });
  }
  steps.push({ title: "Test end to end, then cut over with a rollback plan", why: "Confirms payments, refunds and reports before going live.", area: s.api.length ? "api" : s.hosted.length ? "hosted" : "portal", effort: "Medium" });
  if (!risks.length) risks.push({ level: "Low", risk: "Staff unfamiliar with the new portal.", mitigation: "Train on search, refunds and voids before cutover." });
  return {
    summary: `Mock plan (no AI model) for: ${describeSetup(s).split("\n").slice(1, 3).join("; ")}.`,
    steps: steps.map((st, i) => ({ ...st, priority: i + 1 })),
    risks,
    nextSteps: ["List every Authorize.net feature and integration in use", stored ? "Contact both providers about the saved card export" : "Request Visa Acceptance sandbox access", "Pick a target cutover date"],
  };
}
