import { describe, expect, it } from "vitest";
import { buildHtmlGuide, buildPrompt } from "@/lib/export";
import { guideById, guidesFor } from "@/lib/migration/howto";
import { apiReferenceLinks } from "@/lib/migration/api-crosswalk";

const expectedGuideIds = [
  "int-credentials",
  "int-onboarding",
  "int-checkout",
  "int-paylink",
  "int-payments",
  "int-webhooks",
  "int-stored-data",
  "int-plugin",
  "int-comms",
  "int-rollout",
  "int-reporting",
] as const;

describe("technology integrator walkthroughs", () => {
  it("provides every merchant-moving phase with official sources and completion checks", () => {
    expect(guidesFor("integrator").map((guide) => guide.id)).toEqual(expect.arrayContaining([...expectedGuideIds]));
    for (const id of expectedGuideIds) {
      const guide = guideById("integrator", id);
      expect(guide, id).toBeDefined();
      expect(guide!.steps.length, id).toBeGreaterThanOrEqual(7);
      expect(guide!.verify.length, id).toBeGreaterThanOrEqual(3);
      expect(guide!.sources?.length, id).toBeGreaterThanOrEqual(3);
      expect(guide!.sources!.every((source) => source.url.startsWith("https://docs.visaacceptance.com/") || source.url === apiReferenceLinks.unifiedCheckout), id).toBe(true);
    }
  });

  it("uses the documented technology-partner identity and authentication fields", () => {
    const credentials = guideById("integrator", "int-credentials")!;
    const payments = guideById("integrator", "int-payments")!;
    expect(credentials.steps.some((step) => step.body.includes("Partner Management > Solutions"))).toBe(true);
    expect(credentials.steps.some((step) => step.body.includes("v-c-merchant-id"))).toBe(true);
    expect(payments.steps.some((step) => step.snippet?.includes('"partner": { "solutionId": "YOUR_SOLUTION_ID" }'))).toBe(true);
  });

  it("uses current checkout, webhook and recurring-billing API contracts", () => {
    const checkout = guideById("integrator", "int-checkout")!;
    const webhooks = guideById("integrator", "int-webhooks")!;
    const storedData = guideById("integrator", "int-stored-data")!;
    expect(checkout.steps.some((step) => step.snippet?.includes("POST /uc/v1/sessions"))).toBe(true);
    expect(checkout.steps.some((step) => step.snippet?.includes("VAS.UnifiedCheckout(sessionJWT)"))).toBe(true);
    expect(webhooks.steps.some((step) => step.snippet?.includes('"productId": "unifiedCheckout"'))).toBe(true);
    expect(webhooks.steps.some((step) => step.snippet?.includes('"eventTypes": ["uc.orders.transactionresults"]'))).toBe(true);
    expect(storedData.steps.some((step) => /manual move/.test(step.body))).toBe(true);
    expect(storedData.steps.some((step) => step.snippet?.includes("POST /rbs/v1/plans"))).toBe(true);
    expect(storedData.steps.some((step) => step.snippet?.includes("POST /rbs/v1/subscriptions"))).toBe(true);
  });

  it("keeps official actions and sources in every exported integrator guide", () => {
    for (const id of expectedGuideIds) {
      const guide = guideById("integrator", id)!;
      const input = { track: "integrator" as const, areas: [guide.area], howto: guide };
      const prompt = buildPrompt(input, "integrator");
      const html = buildHtmlGuide(input, guide.title);
      expect(prompt, id).toContain(guide.sources![0]!.url);
      expect(html, id).toContain(guide.sources![0]!.url);
      expect(html, id).toContain(guide.steps[0]!.title);
    }
  });
});
