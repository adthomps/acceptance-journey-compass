import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { HowToStep } from "@/lib/migration/types";
import type { Track } from "@/lib/migration/track";
import { setStepDone, stepsDone, useProgressVersion } from "@/lib/plans/progress";

function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState("Copy");
  return (
    <Button size="sm" variant="ghost" onClick={async () => {
      try { await navigator.clipboard.writeText(text); setState("Copied"); } catch { setState("Couldn't copy"); }
    }}>{state}</Button>
  );
}

/** Ticks are shared per visit, so "My move" can show where you left off. */
export function HowToSteps({ steps, track, guideId }: { steps: HowToStep[]; track: Track; guideId: string }) {
  useProgressVersion();
  const done = stepsDone(track, guideId);
  const count = steps.filter((s) => done[s.id]).length;
  return (
    <div>
      <p className="text-sm text-muted-foreground" role="status">{count} of {steps.length} steps done</p>
      <ol className="mt-4 space-y-6">
        {steps.map((s, i) => (
          <li key={s.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-sm font-medium">{i + 1}</span>
            <div className="min-w-0 space-y-2">
              <div className="flex items-start gap-3">
                <Checkbox id={`step-${s.id}`} checked={!!done[s.id]} onCheckedChange={(v) => setStepDone(track, guideId, s.id, v === true)} className="mt-1" />
                <label htmlFor={`step-${s.id}`} className="font-medium">{s.title}</label>
              </div>
              <p className="text-sm text-muted-foreground">{s.body}</p>
              {s.action && (
                <Button asChild size="sm" variant="outline" className="w-fit">
                  <a href={s.action.url} target="_blank" rel="noreferrer">
                    {s.action.label}<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </Button>
              )}
              {s.authnetNote && <p className="text-sm"><span className="text-accent-foreground">Authorize.net used to:</span> <span className="text-muted-foreground">{s.authnetNote}</span></p>}
              {s.snippet && (
                <div className="rounded-lg border border-border bg-card">
                  <div className="flex justify-end border-b border-border px-2 py-1"><CopyButton text={s.snippet} /></div>
                  <pre className="overflow-x-auto p-4 text-xs"><code>{s.snippet}</code></pre>
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
