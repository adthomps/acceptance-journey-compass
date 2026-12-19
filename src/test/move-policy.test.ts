import { describe, expect, it } from "vitest";
import { mappings, guides } from "@/lib/migration/content";
import { guideById, howToGuides } from "@/lib/migration/howto";
import { authHeaderMappings, exampleVasHeaders, crosswalkForMapping } from "@/lib/migration/api-crosswalk";
import { normalizeEnvironmentNames, expandGuides } from "@/lib/migration/terminology";
import { buildPrompt } from "@/lib/export";
import { mockPlan } from "@/lib/ai-plan/plan.server";
import type { Setup } from "@/lib/ai-plan/schema";

const row = (id: string) => mappings.find((mapping) => mapping.id === id)!;
const base: Setup = { track: "merchant", arb: "none", arbCount: "", cim: "none", cimCount: "", portal: [], hosted: [], api: [], partner: [], merchants: "", deadline: "", notes: "" };

describe("owner-approved move guidance", () => {
  it.each(["acceptjs", "accept-ui", "accept-hosted", "sim", "dpm"])("maps %s to Unified Checkout", (id) => {
    expect(row(id).vas).toContain("Unified Checkout");
    expect(row(id).vas).not.toMatch(/Flex|Pay by Link/);
  });
  it("maps Simple Checkout to Pay by Link only", () => {
    expect(row("simple-checkout").vas).toBe("Pay by Link");
    expect(guideById("merchant", "replace-button")?.steps.find(step => step.id === "s2")?.body).not.toContain("Unified Checkout");
  });
  it.each(["aim", "xml-json", "soap-payments"])("keeps %s payment calls on direct REST", (id) => {
    expect(row(id).compareArea).toBe("api");
    expect(row(id).vas).toContain("/pts/v2/payments");
    expect(row(id).guideId).toBe("rest-payment");
    expect(crosswalkForMapping(id)?.id).toBe("authorize");
  });
  it("requires code evidence before offering Flex in replacement guides", () => {
    for (const id of ["accept-js", "sim-replace", "dpm-replace"]) {
      const guide = guideById("merchant", id)!;
      const mentions = guide.steps.filter(step => /Flex/.test(step.body));
      expect(mentions.length).toBeGreaterThan(0);
      for (const step of mentions) expect(step.body).toMatch(/code.*Unified Checkout.*cannot/);
      expect(JSON.stringify(guide.steps)).not.toMatch(/microform\/v2|new Flex\(|microform\.createToken/);
    }
  });
  it("offers JWT without HTTP Signature headers or guidance", () => {
    const text = JSON.stringify([mappings, guides, howToGuides, authHeaderMappings, exampleVasHeaders]);
    expect(text).not.toContain("HTTP Signature");
    expect(exampleVasHeaders).toContain("authorization: Bearer SDK_GENERATED_JWT");
    expect(exampleVasHeaders).not.toMatch(/HmacSHA256|signature:|v-c-date:/);
    expect(row("auth").vas).toContain("JWT");
  });
  it("warns about manual per-merchant moves without supplying export procedures", () => {
    for (const [track, id] of [["merchant", "stored-data-plan"], ["merchant", "cim-tokens"], ["merchant", "recurring-move"], ["merchant", "arb-api"], ["acquirer", "acq-stored-data"], ["integrator", "int-stored-data"]] as const) {
      const guide = guideById(track, id)!;
      expect(guide.risk).toContain("manual per-merchant move");
      const text = guide.steps.map(step => `${step.title} ${step.body} ${step.snippet ?? ""}`).join(" ");
      expect(text).not.toMatch(/request.*(?:card|secure|delta) export|export every.*subscription|delta export|exportBatch/i);
    }
  });
  it("names environments while preserving exact snippets and URLs", () => {
    expect(normalizeEnvironmentNames("Use production and sandbox; test credentials and live keys.")).toBe("Use Production and Sandbox; Sandbox credentials and Production keys.");
    const guide = guideById("merchant", "sandbox-keys")!;
    expect(guide.steps.find(step => step.id === "s6")?.body).toContain("If any value is not shown, ask");
    const [expanded] = expandGuides([{ ...guide, primaryAction: { label: "production", url: "https://example.com/production/sandbox" }, steps: [{ id: "one", title: "sandbox", body: "production", snippet: "production=sandbox" }] }]);
    expect(expanded?.primaryAction?.url).toBe("https://example.com/production/sandbox");
    expect(expanded?.steps[0]?.snippet).toBe("production=sandbox");
  });
  it("does not add Unified Checkout when only Simple Checkout is selected", () => {
    const plan = mockPlan({ ...base, hosted: ["payment-button"] });
    expect(plan.steps.some(step => step.title.includes("Pay by Link"))).toBe(true);
    expect(plan.steps.some(step => step.title.includes("Unified Checkout"))).toBe(false);
  });
  it("keeps generated plans and exported prompts aligned", () => {
    const plan = mockPlan({ ...base, cim: "api", api: ["acceptjs", "soap"] });
    expect(plan.steps.find(step => step.guideId === "accept-js")?.title).toContain("Unified Checkout");
    expect(plan.steps.find(step => /SOAP/.test(step.title))?.guideId).toBe("rest-payment");
    expect(JSON.stringify(plan)).not.toMatch(/export|Flex/);
    const prompt = buildPrompt({ track: "merchant", areas: ["hosted", "api"] }, "developer");
    expect(prompt).toContain("Offer JWT only");
    expect(prompt).toContain("do not write export steps");
    expect(prompt).toContain("Ask me when an account value is not shown");
  });
});
