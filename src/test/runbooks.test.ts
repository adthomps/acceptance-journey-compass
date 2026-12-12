import { beforeEach, describe, it, expect } from "vitest";
import { guideById } from "@/lib/migration/howto";
import { operationalRunbooks, prerequisiteCheckId, runbookForGuide, summarizeRunbook, verificationCheckId } from "@/lib/migration/runbooks";
import { resetGuideProgress, resetProgress, runbookChecks, setRunbookCheckDone, setStepDone, setStepNotNeeded, startedGuides, stepStates } from "@/lib/plans/progress";

describe("cutover runbook and stored data playbook", () => {
  it("keeps the cutover forward-only and retains historical records", () => {
    const text = JSON.stringify(guideById("merchant", "cutover"));
    expect(text).not.toMatch(/roll[ -]?back|switch[ -]?back/i);
    expect(text).toMatch(/read-only/i);
    expect(text).toMatch(/historical reports and statements/i);
  });

  it("keeps stored data moving forward through the first billing cycles", () => {
    const guide = guideById("merchant", "stored-data-plan")!;
    const text = JSON.stringify(guide);
    expect(text).not.toMatch(/roll[ -]?back|switch[ -]?back|dual-run/i);
    expect(guide.steps.find((step) => step.id === "s4")?.body).toMatch(/mapping/i);
    expect(guide.steps.find((step) => step.id === "s9")?.body).toMatch(/one to two full billing cycles/i);
    expect(guide.steps.find((step) => step.id === "s10")?.body).toMatch(/correct the import or mapping/i);
    expect(guide.risk).toBeTruthy();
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
    expect(definition.conditionalStepIds).toEqual([]);
  });

  it("counts 22 required cutover checks without a conditional rollback", () => {
    const guide = guideById("merchant", "cutover")!;
    const definition = runbookForGuide("cutover")!;
    const initial = summarizeRunbook(guide, definition, {}, {});
    expect(initial.total).toBe(22);
    expect(initial.completed).toBe(0);
    expect(initial.next).toEqual({ kind: "prerequisite", id: "prerequisite-0", label: guide.prerequisites[0] });

    const afterInvalidSkip = summarizeRunbook(guide, definition, { s7: "not-needed" }, {});
    expect(afterInvalidSkip.completed).toBe(0);
    expect(afterInvalidSkip.complete).toBe(false);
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
    setRunbookCheckDone("merchant", "stored-data-plan", prerequisiteCheckId(0), true);
    setStepNotNeeded("merchant", "stored-data-plan", "s11", true);
    expect(runbookChecks("merchant", "stored-data-plan")).toEqual({ "prerequisite-0": true });
    expect(stepStates("merchant", "stored-data-plan")["s11"]).toBe("not-needed");
    expect(startedGuides("merchant")).toEqual([{ guideId: "stored-data-plan", done: [] }]);

    setStepDone("merchant", "stored-data-plan", "s11", true);
    expect(stepStates("merchant", "stored-data-plan")["s11"]).toBe("done");
    resetGuideProgress("merchant", "stored-data-plan");
    expect(startedGuides("merchant")).toEqual([]);
    expect(runbookChecks("merchant", "stored-data-plan")).toEqual({});
  });
});
