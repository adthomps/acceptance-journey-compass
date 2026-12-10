import { describe, expect, it } from "vitest";
import { describeSetup, setupSchema, type Setup } from "@/lib/ai-plan/schema";

const base: Setup = { track: "merchant", arb: "none", arbCount: "", cim: "none", cimCount: "", portal: [], hosted: [], api: [], merchants: "", deadline: "", notes: "" };

describe("AI move plan setup", () => {
  it("describes ARB and CIM usage with counts", () => {
    const t = describeSetup({ ...base, arb: "both", arbCount: "1200", cim: "api", cimCount: "5000" });
    expect(t).toContain("ARB): used in the portal and through the API (about 1200 subscriptions)");
    expect(t).toContain("CIM): used through the API (about 5000 profiles)");
  });
  it("only mentions portfolio size for partners", () => {
    expect(describeSetup({ ...base, merchants: "300" })).not.toContain("Merchants in portfolio");
    expect(describeSetup({ ...base, track: "acquirer", merchants: "300" })).toContain("Merchants in portfolio: 300");
  });
  it("rejects oversized notes", () => {
    expect(setupSchema.safeParse({ ...base, notes: "x".repeat(2001) }).success).toBe(false);
  });
});

import { mockPlan } from "@/lib/ai-plan/plan.server";
describe("mock move plan", () => {
  it("puts stored card work first and flags it high risk when ARB is used", () => {
    const p = mockPlan({ ...base, arb: "api" });
    expect(p.steps[0]?.area).toBe("stored-data");
    expect(p.risks.some((r) => r.level === "High")).toBe(true);
  });
});

describe("hosted vs direct integrations", () => {
  it("plans hosted work separately from API rewrites", () => {
    const p = mockPlan({ ...base, hosted: ["sim", "payment-button"], api: ["aim"] });
    const hosted = p.steps.filter((x) => x.area === "hosted").map((x) => x.title).join(" ");
    expect(hosted).toMatch(/SIM/);
    expect(hosted).toMatch(/Pay by Link/);
    expect(p.steps.some((x) => x.area === "api" && /AIM/.test(x.title))).toBe(true);
  });
});
