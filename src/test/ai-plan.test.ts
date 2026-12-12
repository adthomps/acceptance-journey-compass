import { describe, expect, it } from "vitest";
import { describeSetup, setupSchema, type Setup } from "@/lib/ai-plan/schema";

const base: Setup = { track: "merchant", arb: "none", arbCount: "", cim: "none", cimCount: "", portal: [], hosted: [], api: [], partner: [], merchants: "", deadline: "", notes: "" };

describe("AI move plan setup", () => {
  it("describes ARB and CIM usage with counts", () => {
    const t = describeSetup({ ...base, arb: "both", arbCount: "1200", cim: "api", cimCount: "5000" });
    expect(t).toContain("Automated Recurring Billing (ARB): used in the portal and through the Application Programming Interface (API) (about 1200 subscriptions)");
    expect(t).toContain("Customer Information Manager (CIM) saved customers and cards: used through the API (about 5000 profiles)");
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

describe("partner plans", () => {
  it("acquirer plans include boarding API work, pilot and waves", () => {
    const t = mockPlan({ ...base, track: "acquirer", partner: ["acq-boarding-api"], merchants: "250" }).steps.map((x) => x.title);
    expect(t).toContain("Rebuild automated boarding on the Merchant Boarding Application Programming Interface (API)");
    expect(t).toContain("Roll out about 250 merchants in waves");
  });
  it("integrator plans flag per-merchant keys as high risk", () => {
    const p = mockPlan({ ...base, track: "integrator", partner: ["int-per-merchant-keys"] });
    expect(p.risks.some((r) => r.level === "High" && /wrong merchant/.test(r.risk))).toBe(true);
  });
  it("merchant plans ignore partner work", () => {
    const t = mockPlan({ ...base, partner: ["acq-boarding-api"] }).steps.map((x) => x.title);
    expect(t).not.toContain("Rebuild automated boarding on the Merchant Boarding Application Programming Interface (API)");
  });
});

import { guideById } from "@/lib/migration/howto";
describe("plan steps link to guides", () => {
  const tracks = ["merchant", "acquirer", "integrator"] as const;
  it("every linked guide exists in the planner's track", () => {
    for (const track of tracks) {
      const p = mockPlan({ ...base, track, arb: "both", cim: "api", portal: ["vt"], hosted: ["sim", "accept-hosted", "payment-links"], api: ["aim", "xml-json"],
        partner: ["acq-boarding-api", "acq-boarding-manual", "acq-pricing", "acq-reseller-portal", "acq-reporting", "acq-support", "int-per-merchant-keys", "int-solution-id", "int-plugin", "int-onboarding", "int-webhooks", "int-merchant-comms"] });
      for (const st of p.steps) if (st.guideId) expect(guideById(track, st.guideId), `${track}/${st.guideId}`).toBeDefined();
    }
  });
  it("saved card steps link to the track's stored data guide", () => {
    expect(mockPlan({ ...base, cim: "api" }).steps.find((x) => /saved card/.test(x.title))?.guideId).toBe("stored-data-plan");
    expect(mockPlan({ ...base, track: "acquirer", cim: "api" }).steps.find((x) => /saved card/.test(x.title))?.guideId).toBe("acq-stored-data");
  });
});
