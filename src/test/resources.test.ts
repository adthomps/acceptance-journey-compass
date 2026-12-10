import { describe, expect, it } from "vitest";

import { resources, resourcesFor } from "@/lib/migration/content";

describe("Resources", () => {
  it("marks an item live only when it carries an https link", () => {
    for (const r of resources) {
      if (r.url) {
        expect(r.url).toMatch(/^https:\/\//);
      } else {
        expect(r.desc).toMatch(/to be determined/i);
      }
    }
  });

  it("gives merchants and partners their own items on top of the shared ones", () => {
    const merchant = resourcesFor("merchant");
    const partner = resourcesFor("acquirer");

    expect(merchant.some((r) => r.audience === "merchant")).toBe(true);
    expect(partner.some((r) => r.audience === "acquirer")).toBe(true);
    expect(merchant.some((r) => r.audience === "both")).toBe(true);
    expect(partner.some((r) => r.audience === "both")).toBe(true);
    expect(merchant.some((r) => !r.url)).toBe(true);
    expect(partner.some((r) => !r.url)).toBe(true);
  });

  it("keeps section lists free of duplicate titles", () => {
    for (const audience of ["merchant", "acquirer"] as const) {
      const titles = resourcesFor(audience).map((r) => r.title);
      expect(new Set(titles).size).toBe(titles.length);
    }
  });
});
