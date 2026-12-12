import { beforeEach, describe, it, expect } from "vitest";
import { guideById } from "@/lib/migration/howto";
import { operationalRunbooks, prerequisiteCheckId, runbookForGuide, summarizeRunbook, verificationCheckId } from "@/lib/migration/runbooks";
import { resetGuideProgress, resetProgress, runbookChecks, setRunbookCheckDone, setStepDone, setStepNotNeeded, startedGuides, stepStates } from "@/lib/plans/progress";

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

  it("assigns every runbook step to exactly one phase", () => {
    for (const definition of operationalRunbooks) {
      const guide = guideById("merchant", definition.guideId)!;
      const phaseStepIds = definition.phases.flatMap((phase) => phase.stepIds);
      expect(phaseStepIds.sort()).toEqual(guide.steps.map((step) => step.id).sort());
    }
  });

  it("keeps all rehearsal work before the live move and cleanup phase", () => {
    const definition = runbookForGuide("cutover")!;
    expect(definition.phases.map((phase) => phase.id)).toEqual(["learn-rehearse", "live-cleanup"]);
    expect(definition.phases[0]?.stepIds).toEqual(["s1", "s2", "s3"]);
    expect(definition.phases[1]?.stepIds).toEqual(["s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "s12"]);
    expect(definition.conditionalStepIds).toEqual(["s7"]);
  });

  it("counts 22 cutover checks and resolves rollback as conditional", () => {
    const guide = guideById("merchant", "cutover")!;
    const definition = runbookForGuide("cutover")!;
    const initial = summarizeRunbook(guide, definition, {}, {});
    expect(initial.total).toBe(22);
    expect(initial.completed).toBe(0);
    expect(initial.next).toEqual({ kind: "prerequisite", id: "prerequisite-0", label: guide.prerequisites[0] });

    const afterSkip = summarizeRunbook(guide, definition, { s7: "not-needed" }, {});
    expect(afterSkip.completed).toBe(1);
    expect(afterSkip.complete).toBe(false);
  });

  it("requires readiness, steps, and final verification before completion", () => {
    const guide = guideById("merchant", "stored-data-plan")!;
    const definition = runbookForGuide("stored-data-plan")!;
    const states: Record<string, "done" | "not-needed"> = Object.fromEntries(guide.steps.map((step) => [step.id, step.id === "s11" ? "not-needed" : "done"]));
    const checks: Record<string, boolean> = Object.fromEntries([
      ...guide.prerequisites.map((_, index) => [prerequisiteCheckId(index), true]),
      ...guide.verify.map((_, index) => [verificationCheckId(index), true]),
    ]);
    const summary = summarizeRunbook(guide, definition, states, checks);
    expect(summary.total).toBe(21);
    expect(summary.completed).toBe(21);
    expect(summary.percent).toBe(100);
    expect(summary.complete).toBe(true);
    expect(summary.next).toBeUndefined();
  });
});

describe("runbook visit progress", () => {
  beforeEach(() => resetProgress());

  it("shares readiness, conditional steps, and reset with My move", () => {
    setRunbookCheckDone("merchant", "cutover", prerequisiteCheckId(0), true);
    setStepNotNeeded("merchant", "cutover", "s7", true);
    expect(runbookChecks("merchant", "cutover")).toEqual({ "prerequisite-0": true });
    expect(stepStates("merchant", "cutover")["s7"]).toBe("not-needed");
    expect(startedGuides("merchant")).toEqual([{ guideId: "cutover", done: [] }]);

    setStepDone("merchant", "cutover", "s7", true);
    expect(stepStates("merchant", "cutover")["s7"]).toBe("done");
    resetGuideProgress("merchant", "cutover");
    expect(startedGuides("merchant")).toEqual([]);
    expect(runbookChecks("merchant", "cutover")).toEqual({});
  });
});
