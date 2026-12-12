import { ArrowDown, CheckCircle2, RotateCcw } from "lucide-react";
import { HowToSteps } from "@/components/migration/HowToSteps";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import type { HowToGuide } from "@/lib/migration/types";
import { isRunbookStepResolved, prerequisiteCheckId, runbookPhaseProgress, summarizeRunbook, verificationCheckId, type RunbookDefinition } from "@/lib/migration/runbooks";
import type { Track } from "@/lib/migration/track";
import { resetGuideProgress, runbookChecks, setRunbookCheckDone, stepStates, useProgressVersion } from "@/lib/plans/progress";

function RunbookChecklist({ guide, track, items, kind }: { guide: HowToGuide; track: Track; items: string[]; kind: "prerequisite" | "verification" }) {
  useProgressVersion();
  const checks = runbookChecks(track, guide.id);
  const idFor = kind === "prerequisite" ? prerequisiteCheckId : verificationCheckId;
  return (
    <ul className="mt-4 divide-y divide-border border-y border-border">
      {items.map((item, index) => {
        const checkId = idFor(index);
        const inputId = `${guide.id}-${checkId}`;
        return (
          <li key={checkId} className="flex items-start gap-3 py-3">
            <Checkbox id={inputId} checked={!!checks[checkId]} onCheckedChange={(value) => setRunbookCheckDone(track, guide.id, checkId, value === true)} className="mt-0.5" />
            <label htmlFor={inputId} className="text-sm leading-6">{item}</label>
          </li>
        );
      })}
    </ul>
  );
}

/** Interactive operational wrapper for the two merchant runbooks. */
export function OperationalRunbook({ guide, definition }: { guide: HowToGuide; definition: RunbookDefinition }) {
  useProgressVersion();
  const track: Track = "merchant";
  const states = stepStates(track, guide.id);
  const checks = runbookChecks(track, guide.id);
  const summary = summarizeRunbook(guide, definition, states, checks);
  const prerequisitesDone = guide.prerequisites.filter((_, index) => checks[prerequisiteCheckId(index)]).length;
  const stepsResolved = guide.steps.filter((step) => isRunbookStepResolved(definition, step.id, states)).length;
  const verificationDone = guide.verify.filter((_, index) => checks[verificationCheckId(index)]).length;

  function goToNext() {
    if (!summary.next) return;
    const elementId = summary.next.kind === "step" ? `runbook-step-${summary.next.id}` : `${guide.id}-${summary.next.id}`;
    const element = document.getElementById(elementId);
    element?.scrollIntoView({ behavior: "smooth", block: "center" });
    element?.focus({ preventScroll: true });
  }

  return (
    <div className="space-y-10">
      <section aria-labelledby="runbook-tracker-title" className="rounded-lg border border-primary/60 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-accent-foreground">Interactive runbook</p>
            <h2 id="runbook-tracker-title" className="mt-1 text-xl font-semibold">Your progress</h2>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="outline" size="sm"><RotateCcw />Reset run</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset this runbook?</AlertDialogTitle>
                <AlertDialogDescription>This clears every readiness, step, and verification tick for this runbook in the current visit.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep progress</AlertDialogCancel>
                <AlertDialogAction onClick={() => resetGuideProgress(track, guide.id)}>Reset progress</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        <div className="mt-5 flex items-end justify-between gap-4">
          <p className="text-sm text-muted-foreground" role="status">{summary.completed} of {summary.total} checks complete</p>
          <p className="text-2xl font-semibold" aria-label={`${summary.percent} percent complete`}>{summary.percent}%</p>
        </div>
        <Progress value={summary.percent} aria-label="Overall runbook progress" className="mt-2" />
        <dl className="mt-5 grid grid-cols-3 gap-3 text-sm">
          <div><dt className="text-muted-foreground">Readiness</dt><dd className="mt-1 font-medium">{prerequisitesDone} of {guide.prerequisites.length}</dd></div>
          <div><dt className="text-muted-foreground">Steps</dt><dd className="mt-1 font-medium">{stepsResolved} of {guide.steps.length}</dd></div>
          <div><dt className="text-muted-foreground">Verified</dt><dd className="mt-1 font-medium">{verificationDone} of {guide.verify.length}</dd></div>
        </dl>
        <div className="mt-5 border-t border-border pt-4">
          {summary.complete ? (
            <p role="status" className="flex items-start gap-2 text-sm text-accent-foreground"><CheckCircle2 className="mt-0.5 shrink-0" />Runbook complete for this visit. Keep your operational evidence and decision log with your own project records.</p>
          ) : summary.next ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0"><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Next action</p><p className="mt-1 text-sm font-medium">{summary.next.label}</p></div>
              <Button variant="secondary" size="sm" onClick={goToNext}>Go to next<ArrowDown /></Button>
            </div>
          ) : null}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">Progress stays in memory for this visit and resets if you refresh or close the tab. Exports contain the instructions, not your ticks.</p>
      </section>

      <nav aria-label="Runbook phases" className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
        {definition.phases.map((phase, index) => {
          const progress = runbookPhaseProgress(definition, phase, states);
          return (
            <a key={phase.id} href={`#runbook-phase-${phase.id}`} className={`bg-background p-4 hover:bg-card ${index === definition.phases.length - 1 && definition.phases.length % 2 === 1 ? "sm:col-span-2" : ""}`}>
              <span className="text-xs text-muted-foreground">Phase {index + 1}</span>
              <span className="mt-1 block text-sm font-medium">{phase.title}</span>
              <span className={`mt-2 block text-xs ${progress.complete ? "text-accent-foreground" : "text-muted-foreground"}`}>{progress.complete ? "Phase complete" : `${progress.resolved} of ${progress.total} steps resolved`}</span>
            </a>
          );
        })}
      </nav>

      <section aria-labelledby="runbook-readiness-title">
        <h2 id="runbook-readiness-title" className="text-xl font-semibold">1. Confirm readiness</h2>
        <p className="mt-1 text-sm text-muted-foreground">Tick each item only when the named owner or evidence is in place.</p>
        <RunbookChecklist guide={guide} track={track} items={guide.prerequisites} kind="prerequisite" />
      </section>

      <section aria-labelledby="runbook-steps-title">
        <h2 id="runbook-steps-title" className="text-xl font-semibold">2. Work through the phases</h2>
        <p className="mt-1 text-sm text-muted-foreground">Complete steps in order where possible.{definition.conditionalStepIds.length > 0 ? " Conditional steps can be marked not needed and still leave a clear audit trail for this visit." : ""}</p>
        <div className="mt-6 space-y-10">
          {definition.phases.map((phase, phaseIndex) => {
            const progress = runbookPhaseProgress(definition, phase, states);
            const firstStepIndex = guide.steps.findIndex((step) => step.id === phase.stepIds[0]);
            const steps = guide.steps.filter((step) => phase.stepIds.includes(step.id));
            return (
              <section key={phase.id} id={`runbook-phase-${phase.id}`} aria-labelledby={`runbook-phase-title-${phase.id}`} className="scroll-mt-28 border-t border-border pt-6">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div><p className="text-xs text-muted-foreground">Phase {phaseIndex + 1}</p><h3 id={`runbook-phase-title-${phase.id}`} className="mt-1 text-lg font-semibold">{phase.title}</h3></div>
                  <p className={`text-sm ${progress.complete ? "text-accent-foreground" : "text-muted-foreground"}`}>{progress.resolved} of {progress.total}</p>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{phase.description}</p>
                <HowToSteps steps={steps} track={track} guideId={guide.id} showSummary={false} numberOffset={Math.max(0, firstStepIndex)} conditionalStepIds={definition.conditionalStepIds} idPrefix="runbook-step" />
              </section>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="runbook-verification-title">
        <h2 id="runbook-verification-title" className="text-xl font-semibold">3. Confirm the result</h2>
        <p className="mt-1 text-sm text-muted-foreground">Finish only when every outcome has been checked against your own records.</p>
        <RunbookChecklist guide={guide} track={track} items={guide.verify} kind="verification" />
      </section>
    </div>
  );
}
