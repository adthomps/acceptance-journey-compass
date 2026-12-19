import type { HowToGuide } from "./types";

export type RunbookId = "cutover" | "stored-data-plan";
export type RunbookStepState = "done" | "not-needed";

export interface RunbookPhase {
  id: string;
  title: string;
  description: string;
  stepIds: string[];
}

export interface RunbookDefinition {
  guideId: RunbookId;
  label: string;
  phases: RunbookPhase[];
  /** Conditional steps must be completed or explicitly marked not needed. */
  conditionalStepIds: string[];
}

const definitions: Record<RunbookId, RunbookDefinition> = {
  cutover: {
    guideId: "cutover",
    label: "Cutover day runbook",
    conditionalStepIds: [],
    phases: [
      { id: "learn-rehearse", title: "Learn and rehearse", description: "Practice in sandbox, decide who will check the move (you or someone helping you), and prepare historical access.", stepIds: ["s1", "s2", "s3"] },
      { id: "live-cleanup", title: "Move live and clean up", description: "Submit a small live charge and cancel or void it, check your payments and deposits, download historical records, and close out.", stepIds: ["s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "s12"] },
    ],
  },
  "stored-data-plan": {
    guideId: "stored-data-plan",
    label: "Stored data move playbook",
    conditionalStepIds: ["s11"],
    phases: [
      { id: "prepare", title: "Discover and prepare", description: "Confirm the manual per-merchant move, expected records and identifier mapping; ask for missing values.", stepIds: ["s1", "s2", "s3", "s4", "s5"] },
      { id: "import", title: "Check and reconnect", description: "Check the confirmed moved records, connect each system to the new tokens, and rebuild subscriptions safely.", stepIds: ["s6", "s7", "s8"] },
      { id: "verify-billing", title: "Verify billing and resolve exceptions", description: "Compare every billing cycle and resolve data or charging issues with the providers before continuing.", stepIds: ["s9", "s10"] },
      { id: "close", title: "Follow up and close out", description: "Help only customers who must act, then confirm that every subscription is active on one system.", stepIds: ["s11", "s12"] },
    ],
  },
};

export const operationalRunbooks = Object.values(definitions);

export function runbookForGuide(guideId: string): RunbookDefinition | undefined {
  return operationalRunbooks.find((runbook) => runbook.guideId === guideId);
}

export const prerequisiteCheckId = (index: number) => `prerequisite-${index}`;
export const verificationCheckId = (index: number) => `verification-${index}`;

export function isRunbookStepResolved(
  definition: RunbookDefinition,
  stepId: string,
  states: Record<string, RunbookStepState | undefined>,
): boolean {
  const state = states[stepId];
  return state === "done" || (state === "not-needed" && definition.conditionalStepIds.includes(stepId));
}

export function runbookPhaseProgress(
  definition: RunbookDefinition,
  phase: RunbookPhase,
  states: Record<string, RunbookStepState | undefined>,
) {
  const resolved = phase.stepIds.filter((id) => isRunbookStepResolved(definition, id, states)).length;
  return { resolved, total: phase.stepIds.length, complete: resolved === phase.stepIds.length };
}

export interface RunbookNextAction {
  kind: "prerequisite" | "step" | "verification";
  id: string;
  label: string;
}

export interface RunbookSummary {
  completed: number;
  total: number;
  percent: number;
  complete: boolean;
  next?: RunbookNextAction;
}

/** Pure progress calculation shared by the runbook screen and My move. */
export function summarizeRunbook(
  guide: HowToGuide,
  definition: RunbookDefinition,
  states: Record<string, RunbookStepState | undefined>,
  checks: Record<string, boolean>,
): RunbookSummary {
  const prerequisitesDone = guide.prerequisites.filter((_, index) => checks[prerequisiteCheckId(index)]).length;
  const stepsDone = guide.steps.filter((step) => isRunbookStepResolved(definition, step.id, states)).length;
  const verificationDone = guide.verify.filter((_, index) => checks[verificationCheckId(index)]).length;
  const completed = prerequisitesDone + stepsDone + verificationDone;
  const total = guide.prerequisites.length + guide.steps.length + guide.verify.length;

  const prerequisiteIndex = guide.prerequisites.findIndex((_, index) => !checks[prerequisiteCheckId(index)]);
  const nextStep = guide.steps.find((step) => !isRunbookStepResolved(definition, step.id, states));
  const verificationIndex = guide.verify.findIndex((_, index) => !checks[verificationCheckId(index)]);
  const next: RunbookNextAction | undefined = prerequisiteIndex >= 0
    ? { kind: "prerequisite", id: prerequisiteCheckId(prerequisiteIndex), label: guide.prerequisites[prerequisiteIndex] ?? "Confirm a prerequisite" }
    : nextStep
      ? { kind: "step", id: nextStep.id, label: nextStep.title }
      : verificationIndex >= 0
        ? { kind: "verification", id: verificationCheckId(verificationIndex), label: guide.verify[verificationIndex] ?? "Confirm the result" }
        : undefined;

  return {
    completed,
    total,
    percent: total === 0 ? 100 : Math.round((completed / total) * 100),
    complete: completed === total,
    ...(next ? { next } : {}),
  };
}
