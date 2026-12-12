import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { HowToStep } from "@/lib/migration/types";
import type { Track } from "@/lib/migration/track";
import { setStepDone, setStepNotNeeded, stepsDone, stepStates, useProgressVersion } from "@/lib/plans/progress";

function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState("Copy");
  return (
    <Button size="sm" variant="ghost" onClick={async () => {
      try { await navigator.clipboard.writeText(text); setState("Copied"); } catch { setState("Couldn't copy"); }
    }}>{state}</Button>
  );
}

/** Ticks are shared per visit, so "My move" can show where you left off. */
export function HowToSteps({
  steps,
  track,
  guideId,
  showSummary = true,
  numberOffset = 0,
  conditionalStepIds = [],
  idPrefix = "step",
}: {
  steps: HowToStep[];
  track: Track;
  guideId: string;
  showSummary?: boolean;
  numberOffset?: number;
  conditionalStepIds?: string[];
  idPrefix?: string;
}) {
  useProgressVersion();
  const done = stepsDone(track, guideId);
  const states = stepStates(track, guideId);
  const count = steps.filter((step) => done[step.id]).length;
  return (
    <div>
      {showSummary && <p className="text-sm text-muted-foreground" role="status">{count} of {steps.length} steps done</p>}
      <ol className="mt-4 space-y-6">
        {steps.map((step, index) => {
          const isConditional = conditionalStepIds.includes(step.id);
          const isNotNeeded = states[step.id] === "not-needed";
          const inputId = `${idPrefix}-${step.id}`;
          return (
            <li key={step.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-sm font-medium">{numberOffset + index + 1}</span>
              <div className="min-w-0 space-y-2">
                <div className="flex items-start gap-3">
                  <Checkbox id={inputId} checked={!!done[step.id]} onCheckedChange={(value) => setStepDone(track, guideId, step.id, value === true)} className="mt-1" />
                  <div>
                    <label htmlFor={inputId} className={`font-medium ${isNotNeeded ? "text-muted-foreground" : ""}`}>{step.title}</label>
                    {isConditional && <p className="mt-1 text-xs text-muted-foreground">Conditional step · complete it or record that it was not needed.</p>}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{step.body}</p>
                {isConditional && (
                  <Button size="sm" variant="ghost" className="w-fit" onClick={() => setStepNotNeeded(track, guideId, step.id, !isNotNeeded)}>
                    {isNotNeeded ? "Include this step" : "Mark not needed for this run"}
                  </Button>
                )}
                {isNotNeeded && <p role="status" className="text-sm text-accent-foreground">Not needed for this run</p>}
                {step.action && (
                  <Button asChild size="sm" variant="outline" className="w-fit">
                    <a href={step.action.url} target="_blank" rel="noreferrer">
                      {step.action.label}<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </Button>
                )}
                {step.authnetNote && <p className="text-sm"><span className="text-accent-foreground">Authorize.net used to:</span> <span className="text-muted-foreground">{step.authnetNote}</span></p>}
                {step.snippet && (
                  <div className="rounded-lg border border-border bg-card">
                    <div className="flex justify-end border-b border-border px-2 py-1"><CopyButton text={step.snippet} /></div>
                    <pre className="overflow-x-auto p-4 text-xs"><code>{step.snippet}</code></pre>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
