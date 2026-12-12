import { describe, it, expect } from "vitest";
import { guideById } from "@/lib/migration/howto";

describe("cutover runbook and stored data playbook", () => {
  it("cutover runbook covers rollback criteria, dual-run and older refunds", () => {
    const text = JSON.stringify(guideById("merchant", "cutover"));
    expect(text).toMatch(/rollback criteria/i);
    expect(text).toMatch(/Dual-run period/);
    expect(text).toMatch(/Refund older Authorize\.net payments/);
  });
  it("stored data playbook covers the mapping file, dual-run and rollback", () => {
    const g = guideById("merchant", "stored-data-plan")!;
    const titles = g.steps.map((s) => s.title);
    expect(titles).toContain("Agree the mapping file");
    expect(titles).toContain("Run a dual-run period");
    expect(titles).toContain("Know when to roll back");
    expect(g.risk).toBeTruthy();
  });
});
