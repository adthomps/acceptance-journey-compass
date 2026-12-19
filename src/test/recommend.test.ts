import { describe, expect, it } from "vitest";
import { recommend } from "@/lib/migration/recommend";

describe("recommend", () => {
  it("routes partners to the portfolio guide", () => {
    const r = recommend({ role: "partner", usage: [], team: "full", merchants: 50, storedCards: false });
    expect(r.areas.map((a) => a.id)).toContain("portfolio");
  });
  it("rates large portfolios as high effort", () => {
    const r = recommend({ role: "partner", usage: [], team: "full", merchants: 500, storedCards: false });
    expect(r.areas.find((a) => a.id === "portfolio")?.effort).toBe("High");
  });
  it("keeps a direct API on the API path when there is no development team", () => {
    const r = recommend({ role: "merchant", usage: ["api"], team: "none", storedCards: false });
    const ids = r.areas.map((a) => a.id);
    expect(ids).toContain("api");
    expect(ids).not.toContain("hosted");
  });
  it("raises API effort when cards are stored", () => {
    const r = recommend({ role: "merchant", usage: ["api"], team: "full", storedCards: true });
    expect(r.areas.find((a) => a.id === "api")?.effort).toBe("High");
  });
  it("flags recurring billing risk", () => {
    const r = recommend({ role: "merchant", usage: ["arb"], team: "none", storedCards: false });
    expect(r.risks.join(" ")).toMatch(/Automated Recurring Billing \(ARB\) subscriptions/);
  });
  it("defaults to the portal when nothing is selected", () => {
    const r = recommend({ role: "merchant", usage: [], team: "none", storedCards: false });
    expect(r.areas.map((a) => a.id)).toEqual(["portal"]);
  });
});

describe("older Authorize.net integrations", () => {
  it("flags SIM/AIM/DPM/SOAP as an urgent risk and plans an API move", () => {
    const r = recommend({ role: "merchant", usage: ["legacy"], team: "full", storedCards: false });
    expect(r.risks[0]).toMatch(/Older Authorize.net integrations/);
    expect(r.areas.map((a) => a.id)).toContain("api");
  });
});

describe("saved cards and subscriptions", () => {
  it("adds a stored data phase and high-risk warning when ARB or CIM is used", () => {
    for (const usage of [["arb"], ["cim"]] as const) {
      const r = recommend({ role: "merchant", usage: [...usage], team: "full", storedCards: false });
      expect(r.phases.some((p) => p.startsWith("Stored data"))).toBe(true);
      expect(r.risks.some((x) => x.startsWith("High risk: existing") && /manual move/.test(x))).toBe(true);
      if (usage[0] === "arb") expect(r.risks.join(" ")).not.toMatch(/CIM/);
      if (usage[0] === "cim") expect(r.risks.join(" ")).not.toMatch(/ARB/);
    }
  });
  it("rates the portal high effort when subscriptions are managed there", () => {
    const r = recommend({ role: "merchant", usage: ["portal", "arb"], team: "none", storedCards: false });
    expect(r.areas.find((a) => a.id === "portal")?.effort).toBe("High");
  });
  it("leaves plans without stored data free of the stored data phase", () => {
    const r = recommend({ role: "merchant", usage: ["portal"], team: "none", storedCards: false });
    expect(r.phases.some((p) => p.startsWith("Stored data"))).toBe(false);
  });
});
