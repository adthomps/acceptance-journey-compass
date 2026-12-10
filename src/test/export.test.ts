import { describe, it, expect } from "vitest";
import { buildBlueprint, buildHtmlGuide, buildPrompt, escapeHtml } from "@/lib/export";
import { recommend } from "@/lib/migration/recommend";

const answers = { role: "partner" as const, usage: ["api" as const], team: "full" as const, merchants: 300, storedCards: true };
const rec = recommend(answers);
const input = { track: "acquirer" as const, answers, rec, areas: rec.areas.map((a) => a.id) };

describe("exports", () => {
  it("blueprint has schema version and every recommended area", () => {
    const b = buildBlueprint(input);
    expect(b.schemaVersion).toBe(4);
    expect(b.track).toBe("acquirer");
    expect(b.areas.map((a) => a.id)).toEqual(rec.areas.map((a) => a.id));
  });
  it("prompt includes the user's answers", () => {
    expect(buildPrompt(input, "partner")).toContain("300 merchants");
  });
  it("html escapes markup and has no scripts", () => {
    expect(escapeHtml("<b>")).toBe("&lt;b&gt;");
    expect(buildHtmlGuide(input, "<x>")).not.toContain("<script");
    expect(buildHtmlGuide(input, "<x>")).toContain("&lt;x&gt;");
  });
});

import { mockPlan } from "@/lib/ai-plan/plan.server";
describe("AI plan export", () => {
  const setup = { track: "merchant" as const, arb: "api" as const, arbCount: "", cim: "none" as const, cimCount: "", portal: [], hosted: [], api: [], partner: [], merchants: "", deadline: "", notes: "<b>x</b>" };
  const plan = mockPlan(setup);
  const input = { track: "merchant" as const, areas: [], aiPlan: { setup, plan } };
  it("puts the plan steps in the prompt, HTML guide and blueprint", () => {
    expect(buildPrompt(input, "developer")).toContain(plan.steps[0]!.title);
    const html = buildHtmlGuide(input, "T");
    expect(html).toContain("Prioritized steps");
    expect(html).not.toContain("<b>x</b>");
    expect(buildBlueprint(input).aiPlan?.plan.steps.length).toBe(plan.steps.length);
  });
});
