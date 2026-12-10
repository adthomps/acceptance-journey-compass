import { describe, expect, it } from "vitest";
import { describeSetup, setupSchema, type Setup } from "@/lib/ai-plan/schema";

const base: Setup = { track: "merchant", arb: "none", arbCount: "", cim: "none", cimCount: "", portal: [], api: [], merchants: "", deadline: "", notes: "" };

describe("AI move plan setup", () => {
  it("describes ARB and CIM usage with counts", () => {
    const t = describeSetup({ ...base, arb: "both", arbCount: "1200", cim: "api", cimCount: "5000" });
    expect(t).toContain("ARB): used in the portal and through the API (about 1200 subscriptions)");
    expect(t).toContain("CIM): used through the API (about 5000 profiles)");
  });
  it("only mentions portfolio size for partners", () => {
    expect(describeSetup({ ...base, merchants: "300" })).not.toContain("Merchants in portfolio");
    expect(describeSetup({ ...base, track: "partner", merchants: "300" })).toContain("Merchants in portfolio: 300");
  });
  it("rejects oversized notes", () => {
    expect(setupSchema.safeParse({ ...base, notes: "x".repeat(2001) }).success).toBe(false);
  });
});
