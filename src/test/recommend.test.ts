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
  it("sends API users without developers to hosted products", () => {
    const r = recommend({ role: "merchant", usage: ["api"], team: "none", storedCards: false });
    const ids = r.areas.map((a) => a.id);
    expect(ids).toContain("hosted");
    expect(ids).not.toContain("api");
  });
  it("raises API effort when cards are stored", () => {
    const r = recommend({ role: "merchant", usage: ["api"], team: "full", storedCards: true });
    expect(r.areas.find((a) => a.id === "api")?.effort).toBe("High");
  });
  it("flags recurring billing risk", () => {
    const r = recommend({ role: "merchant", usage: ["arb"], team: "none", storedCards: false });
    expect(r.risks.join(" ")).toMatch(/Recurring/);
  });
  it("defaults to the portal when nothing is selected", () => {
    const r = recommend({ role: "merchant", usage: [], team: "none", storedCards: false });
    expect(r.areas.map((a) => a.id)).toEqual(["portal"]);
  });
});

describe("deprecated Authorize.net integrations", () => {
  it("flags SIM/AIM/DPM/SOAP as an urgent risk and plans an API move", () => {
    const r = recommend({ role: "merchant", usage: ["legacy"], team: "full", storedCards: false });
    expect(r.risks[0]).toMatch(/Deprecated Authorize.net/);
    expect(r.areas.map((a) => a.id)).toContain("api");
  });
});
