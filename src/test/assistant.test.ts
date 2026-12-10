import { describe, it, expect } from "vitest";
import { searchContent } from "@/lib/assistant/provider";
describe("searchContent", () => {
  it("returns nothing for unrelated text", () => { expect(searchContent("zzqx", "merchant")).toEqual([]); });
  it("caps results at the limit", () => { expect(searchContent("payment transaction api", "merchant", 2).length).toBeLessThanOrEqual(2); });
  it("keeps partner-only rows out of merchant answers", () => {
    expect(searchContent("boarding reseller hierarchy", "merchant").every((m) => m.area !== "portfolio")).toBe(true);
    expect(searchContent("boarding reseller hierarchy", "acquirer").some((m) => m.area === "portfolio")).toBe(true);
  });
});
