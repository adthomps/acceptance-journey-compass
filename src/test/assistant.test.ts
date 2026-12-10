import { describe, it, expect } from "vitest";
import { searchContent } from "@/lib/assistant/provider";
describe("searchContent", () => {
  it("returns nothing for unrelated text", () => { expect(searchContent("zzqx")).toEqual([]); });
  it("caps results at the limit", () => { expect(searchContent("payment transaction api", 2).length).toBeLessThanOrEqual(2); });
});
