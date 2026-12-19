import { cartById } from "@/lib/migration/content";
import { describeSetup, type AiPlan, type AiPlanResult, type PlanRisk, type PlanStep, type Setup } from "./schema";
import { createAbbreviationExpander } from "@/lib/migration/terminology";

/**
 * Mock plan generator: a skeleton with no AI model. It builds a rule-based plan from the setup
 * so a model-backed generator can replace this function later without UI changes.
 */
export async function generateMovePlan(setup: Setup): Promise<AiPlanResult> {
  return { ok: true, plan: mockPlan(setup) };
}

/** Picks the guide for a step in the planner's own track; undefined when that track has none. */
function guideFor(track: Setup["track"], merchant?: string, acquirer?: string, integrator?: string): string | undefined {
  return { merchant, acquirer, integrator }[track];
}

export function mockPlan(s: Setup): AiPlan {
  const steps: Omit<PlanStep, "priority">[] = [];
  const risks: PlanRisk[] = [];
  const stored = s.cim !== "none" || s.arb !== "none";
  const savedCards = s.cim !== "none";
  const has = (v: Setup["partner"][number]) => s.track !== "merchant" && s.partner.includes(v);
  const count = s.merchants ? `about ${s.merchants}` : "your";
  if (s.track === "acquirer") {
    steps.push({ guideId: "hierarchy", title: "Agree the portfolio hierarchy and boarding approach", why: "Merchants must be boarded before anything else can move.", area: "portfolio", effort: "Medium" });
    if (has("acq-boarding-api")) steps.push({ guideId: "boarding", title: "Rebuild automated boarding on the Merchant Boarding API", why: "Your Authorize.net boarding calls do not carry over.", area: "portfolio", effort: "High" });
    if (has("acq-boarding-manual")) steps.push({ guideId: "boarding", title: "Set up manual boarding and underwriting in partner access", why: "Your team needs the new forms and approval flow before the first wave.", area: "portfolio", effort: "Medium" });
    if (has("acq-pricing")) {
      steps.push({ guideId: "acq-pricing", title: "Recreate pricing, fees and residual reports", why: "Buy rates and residuals must match before merchants move.", area: "portfolio", effort: "Medium" });
      risks.push({ level: "Medium", risk: "Residuals or merchant fees change unexpectedly.", mitigation: "Reconcile one month of residuals side by side." });
    }
    if (has("acq-reseller-portal")) steps.push({ guideId: "hierarchy", title: "Give your staff partner access and roles", why: "Replace Reseller Interface logins with delegated partner roles.", area: "portfolio", effort: "Low" });
    if (has("acq-reporting")) steps.push({ guideId: "acq-reporting", title: "Rebuild portfolio reporting", why: "Cross-merchant reports and exports are set up differently.", area: "portfolio", effort: "Medium" });
    if (has("acq-support")) steps.push({ guideId: "partner-support", title: "Prepare merchant support scripts and training", why: "Merchants will call you first about the new portal.", area: "portfolio", effort: "Low" });
  }
  if (s.track === "integrator") {
    steps.push({ guideId: "int-credentials", title: "Choose the credential model and rebuild platform payment calls", why: "Every merchant on your platform depends on this rewrite.", area: "api", effort: "High" });
    if (has("int-per-merchant-keys")) {
      steps.push({ guideId: "int-credentials", title: "Replace per-merchant API Login IDs with partner credentials", why: "Collecting a key from each merchant does not scale to the move.", area: "api", effort: "High" });
      risks.push({ level: "High", risk: "Payments routed to the wrong merchant account.", mitigation: "Map every merchant ID to its new account and test with a pilot group." });
    }
    if (has("int-solution-id")) steps.push({ guideId: "int-credentials", title: "Register your solution identifier", why: "Replaces the Authorize.net solution ID so transactions are credited to you.", area: "api", effort: "Low" });
    if (has("int-plugin")) steps.push({ guideId: "int-plugin", title: "Ship a new plugin or cart extension version", why: "Merchants must upgrade before they can switch.", area: "api", effort: "High" });
    if (has("int-onboarding")) steps.push({ guideId: "int-onboarding", title: "Rebuild in-app merchant sign-up and connection", why: "New merchants need to connect Visa Acceptance from your software.", area: "portfolio", effort: "Medium" });
    if (has("int-webhooks")) steps.push({ guideId: "int-webhooks", title: "Move webhooks to per-merchant Visa Acceptance notifications", why: "Event names and payloads change.", area: "api", effort: "Medium" });
    if (has("int-merchant-comms")) steps.push({ guideId: "int-comms", title: "Plan merchant communications for each wave", why: "Merchants need dates, steps and what changes for them.", area: "portfolio", effort: "Low" });
  }
  if (savedCards) {
    steps.push({ guideId: guideFor(s.track, "stored-data-plan", "acq-stored-data", "int-stored-data"), title: "Acknowledge the manual saved card move", why: "Existing CIM profiles need a manual move, per merchant, before they can continue.", area: "stored-data", effort: "High" });
    risks.push({ level: "High", risk: "Existing saved cards cannot continue until that manual move is done.", mitigation: "Record that the move is manual and per merchant, then follow the stored-data guide." });
  }
  if (s.arb !== "none") {
    steps.push({ guideId: guideFor(s.track, "recurring-move", "acq-stored-data", "int-stored-data"), title: "Acknowledge the manual subscription move", why: "Existing ARB subscriptions need a manual move, per merchant, before they can continue.", area: "stored-data", effort: "High" });
    risks.push({ level: "High", risk: "Existing subscriptions cannot continue until that manual move is done.", mitigation: "Record that the move is manual and per merchant, then follow the subscription guide." });
  }
  const checkout = s.hosted.filter((h) => h !== "payment-button" && h !== "payment-links");
  const oldForms = checkout.filter((h) => h === "sim" || h === "dpm");
  if (checkout.length) {
    steps.push(oldForms.length
      ? { guideId: guideFor(s.track, "legacy-replace"), title: `Replace hosted forms (${oldForms.join(", ").toUpperCase()}) with Unified Checkout`, why: "SIM and DPM move to Unified Checkout. Flex only when Unified Checkout cannot do the job shown in the code.", area: "hosted", effort: "Medium" }
      : { guideId: guideFor(s.track, "unified-checkout"), title: "Move hosted checkout to Unified Checkout", why: "Accept Hosted, Accept UI, SIM, and DPM move to Unified Checkout. Flex only when Unified Checkout cannot do the job shown in the code.", area: "hosted", effort: "Medium" });
  }
  if (s.hosted.includes("accept-ui")) steps.push({ guideId: guideFor(s.track, "accept-ui", undefined, "int-checkout"), title: "Replace the Accept UI pop-up card form with Unified Checkout", why: "The payment nonce (opaqueData) becomes a transient token, so the button and its response handler change.", area: "hosted", effort: "Medium" });
  if (s.api.includes("acceptjs")) steps.push({ guideId: guideFor(s.track, "accept-js", undefined, "int-checkout"), title: "Replace Accept.js with Unified Checkout", why: "Accept.js moves to Unified Checkout. Flex only when Unified Checkout cannot do the job shown in the code.", area: "hosted", effort: "Medium" });
  if (s.api.includes("relay")) steps.push({ guideId: guideFor(s.track, "webhooks"), title: "Move Relay Response to Unified Checkout and Webhooks", why: "Relay Response moves to Unified Checkout for checkout and Webhooks when fulfillment cannot depend on the browser return.", area: "hosted", effort: "Medium" });
  if (s.hosted.includes("accept-customer")) {
    steps.push({ guideId: guideFor(s.track, "accept-customer", "acq-stored-data", "int-stored-data"), title: "Replace Accept Customer saved-card pages", why: "There is no drop-in profile page: customers add or pick saved cards in Unified Checkout and you list or remove them yourself.", area: "stored-data", effort: "High" });
    risks.push({ level: "High", risk: "Customers cannot see or update their saved cards after the move.", mitigation: "Move saved profiles first, then switch each Accept Customer page and test adding, picking and removing a card." });
  }
  if (s.hosted.includes("payment-button") || s.hosted.includes("payment-links")) {
    steps.push({ guideId: guideFor(s.track, "replace-button"), title: "Recreate payment buttons and links with Pay by Link", why: "No code needed: share links, QR codes or HTML button code.", area: "hosted", effort: "Low" });
    risks.push({ level: "Medium", risk: "Old buttons, links and printed QR codes keep pointing to Authorize.net.", mitigation: "List every place they appear and replace them before closing Authorize.net." });
  }
  const cart = s.track === "merchant" && s.cart ? cartById(s.cart) : undefined;
  if (cart) {
    steps.push({ guideId: cart.guideId, title: `Switch ${cart.name} to its Visa Acceptance payment option`, why: cart.desc, area: "hosted", effort: cart.id === "adobe-commerce" || cart.id === "salesforce" ? "High" : "Medium" });
    risks.push({ level: "Medium", risk: `Saved cards and renewals inside ${cart.name} stay with Authorize.net until a manual move, per merchant.`, mitigation: "Record that the move is manual and per merchant before removing the old plugin." });
  }
  const legacy = s.api.filter((a) => a === "aim" || a === "soap");
  if (legacy.length) {
    steps.push({ guideId: guideFor(s.track, "legacy-replace", undefined, "int-payments"), title: `Rewrite older direct integrations (${legacy.join(", ").toUpperCase()})`, why: "These need a rewrite to the REST APIs, not a port.", area: "api", effort: "High" });
    risks.push({ level: "Medium", risk: "Rewrites take longer than expected.", mitigation: "Inventory every call in code before estimating." });
  }
  if (s.api.some((item) => item !== "relay" && item !== "acceptjs" && item !== "webhooks")) steps.push({ guideId: guideFor(s.track, "sandbox-keys", undefined, "int-payments"), title: "Set up Sandbox REST keys and rebuild API calls", why: "A direct API moves to the matching REST path. Request shapes, JWT signing, and response codes all change.", area: "api", effort: "Medium" });
  if (s.portal.length) steps.push({ guideId: guideFor(s.track, "portal-setup", "hierarchy"), title: "Set up the Visa Acceptance for SMB Portal", why: `Recreate ${s.portal.length} portal feature(s) you use today.`, area: "portal", effort: "Low" });
  if (s.track !== "merchant") {
    steps.push({ guideId: s.track === "acquirer" ? "waves" : "int-rollout", title: "Run a pilot with a few merchants", why: "Prove the move before rolling out.", area: "portfolio", effort: "Medium" });
    steps.push({ guideId: s.track === "acquirer" ? "waves" : "int-rollout", title: `Roll out ${count} merchants in waves`, why: "Waves limit the impact of any issue.", area: "portfolio", effort: "Medium" });
  }
  steps.push({ guideId: guideFor(s.track, "cutover", "waves", "int-rollout"), title: "Test end to end, then complete the live move", why: "Confirms payments, refunds and reports before going live.", area: s.api.length ? "api" : s.hosted.length ? "hosted" : "portal", effort: "Medium" });
  if (!risks.length) risks.push({ level: "Low", risk: "Staff unfamiliar with the new portal.", mitigation: "Train on search, refunds and voids before cutover." });
  const plan: AiPlan = {
    summary: `Mock plan (no AI model) for: ${describeSetup(s).split("\n").slice(1, 3).join("; ")}.`,
    steps: steps.map((st, i) => ({ ...st, priority: i + 1 })),
    risks,
    nextSteps: ["List every Authorize.net feature and integration in use", stored ? `Acknowledge that existing ${[savedCards ? "CIM profiles" : "", s.arb !== "none" ? "ARB subscriptions" : ""].filter(Boolean).join(" and ")} need a manual move, per merchant` : "Request Visa Acceptance Sandbox access", "Pick a target cutover date"],
  };
  const expand = createAbbreviationExpander();
  return {
    ...plan,
    summary: expand(plan.summary),
    steps: plan.steps.map((step) => ({ ...step, title: expand(step.title), why: expand(step.why) })),
    risks: plan.risks.map((risk) => ({ ...risk, risk: expand(risk.risk), mitigation: expand(risk.mitigation) })),
    nextSteps: plan.nextSteps.map(expand),
  };
}
