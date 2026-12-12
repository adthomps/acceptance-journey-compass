import { describe, expect, it } from "vitest";
import { buildHtmlGuide, buildPrompt } from "@/lib/export";
import { acquirerMappingsForPhase } from "@/lib/migration/acquirer-rollout";
import { guideById } from "@/lib/migration/howto";

const guideId = "acq-solutions";

describe("acquirer Solution registration and merchant onboarding", () => {
  it("is the real guide linked from the first rollout phase", () => {
    const guide = guideById("acquirer", guideId);
    expect(guide).toBeDefined();
    expect(guide!.steps.length).toBeGreaterThanOrEqual(10);
    expect(guide!.verify.length).toBeGreaterThanOrEqual(4);
    expect(guide!.sources!.length).toBeGreaterThanOrEqual(5);
    expect(acquirerMappingsForPhase("discover").map((mapping) => mapping.guideId)).toContain(guideId);
  });

  it("separates technology partner Solution registration from acquirer authorization", () => {
    const guide = guideById("acquirer", guideId)!;
    expect(guide.steps[1]!.body).toContain("Partner Management > Solutions");
    expect(guide.steps[1]!.body).toContain("technology partner—not the acquiring partner");
    expect(guide.steps[1]!.body).toContain("never ask for its Public-Key Cryptography Standards #12 (P12) private key");
  });

  it("uses the documented new-merchant boarding association", () => {
    const guide = guideById("acquirer", guideId)!;
    const step = guide.steps.find((item) => item.id === "s5")!;
    expect(step.snippet).toContain("POST /boarding/v1/registrations");
    expect(step.snippet).toContain('"integrationInformation"');
    expect(step.snippet).toContain('"tenantConfigurations"');
    expect(step.snippet).toContain('{ "solutionId": "YOUR_TEST_SOLUTION_ID" }');
  });

  it("uses PICS for existing merchants and audits the exact merchant list", () => {
    const guide = guideById("acquirer", guideId)!;
    const existing = guide.steps.find((item) => item.id === "s6")!;
    const audit = guide.steps.find((item) => item.id === "s8")!;
    expect(existing.snippet).toContain("POST /pics/v1/tenants-configurations");
    expect(existing.snippet).toContain('"merchantOrganizationId": "TRANSACTING_MERCHANT_ID"');
    expect(audit.snippet).toContain("GET /pics/v1/tenants-configurations?solutionId=YOUR_TEST_SOLUTION_ID");
  });

  it("supports disabling and restoring only the selected merchant", () => {
    const guide = guideById("acquirer", guideId)!;
    const step = guide.steps.find((item) => item.id === "s10")!;
    expect(step.snippet).toContain("PATCH /pics/v1/tenants-configurations/TENANT_CONFIGURATION_ID");
    expect(step.snippet).toContain('{ "status": "INACTIVE" }');
    expect(step.snippet).toContain('{ "status": "LIVE" }');
  });

  it("keeps steps, actions and official sources in prompt and HTML exports", () => {
    const guide = guideById("acquirer", guideId)!;
    const input = { track: "acquirer" as const, areas: [guide.area], howto: guide };
    const prompt = buildPrompt(input, "partner");
    const html = buildHtmlGuide(input, guide.title);
    expect(prompt).toContain(guide.sources![0]!.url);
    expect(prompt).toContain("POST /pics/v1/tenants-configurations");
    expect(html).toContain(guide.sources![0]!.url);
    expect(html).toContain(guide.steps[0]!.title);
    expect(html).toContain(guide.primaryAction!.url);
    expect(html).toContain(guide.secondaryAction!.url);
  });
});
