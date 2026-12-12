import { describe, expect, it } from "vitest";
import { sideBySideTasks, sideBySideForMapping } from "@/lib/migration/side-by-side";
import { mappingsFor } from "@/lib/migration/content";

describe("side-by-side portal tasks", () => {
  it("covers the eight common portal tasks plus void, each sourced on both sides", () => {
    expect(sideBySideTasks.length).toBeGreaterThanOrEqual(8);
    for (const t of sideBySideTasks) {
      expect(t.authnet.source.url).toMatch(/authorize\.net/);
      expect(t.vas.source.url).toMatch(/^https:\/\/docs\.visaacceptance\.com\/smb\/experience\//);
      expect(t.authnet.steps.length).toBeGreaterThan(2);
      expect(t.vas.steps.length).toBeGreaterThan(2);
    }
  });
  it("links only to comparison rows that exist", () => {
    const ids = new Set(mappingsFor("merchant").map((m) => m.id));
    for (const t of sideBySideTasks) for (const id of t.mappingIds) expect(ids.has(id)).toBe(true);
  });
  it("opens refund from the search row and nothing from an API-only row", () => {
    expect(sideBySideForMapping("search")?.id).toBe("find-transaction");
    expect(sideBySideForMapping("aim")).toBeUndefined();
  });
});
