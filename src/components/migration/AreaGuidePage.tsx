import { sideBySideTasks } from "@/lib/migration/side-by-side";
import { ApiCrosswalkLink } from "@/components/migration/ApiCrosswalkLink";
import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Link } from "@tanstack/react-router";
import { mappings } from "@/lib/migration/content";
import { guidesFor, kindLabel } from "@/lib/migration/howto";
import type { AreaGuide } from "@/lib/migration/types";
import type { Track } from "@/lib/migration/track";
import { EffortBadge } from "./EffortBadge";
import { ExportMenu } from "./ExportMenu";
import { MappingGuideLink } from "./MappingGuideLink";
import { SideBySideLink } from "./SideBySideLink";

export function AreaGuidePage({ guide, track }: { guide: AreaGuide; track: Track }) {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const rows = mappings.filter((m) => m.area === guide.id);
  const count = guide.checklist.filter((c) => done[c.id]).length;

  return (
    <main className="mx-auto max-w-6xl space-y-12 px-4 py-10">
      <section>
        <p className="text-sm text-accent-foreground">{guide.audience}</p>
        <h1 className="mt-1 text-3xl font-semibold">{guide.title}</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">{guide.summary}</p>
        <div className="mt-4"><ExportMenu input={{ track, areas: [guide.id] }} title={guide.title} fileBase={`${guide.id}-guide`} /></div>
      </section>

      {guide.id === "portal" && <section><h2 className="mb-4 text-xl font-semibold">SMB portal walkthroughs</h2><ul className="divide-y divide-border">{sideBySideTasks.map(task => <li key={task.id} className="py-3"><Link to="/$track/portal-walkthrough/$taskId" params={{ track, taskId: task.id }} className="font-medium text-primary hover:underline">{task.title}</Link><p className="mt-1 text-sm text-muted-foreground">{task.vas.path}</p></li>)}</ul></section>}

      {guidesFor(track).some((g) => g.area === guide.id) && (
        <section>
          <h2 className="mb-4 text-xl font-semibold">Step-by-step guides</h2>
          <ul className="divide-y divide-border rounded-lg border border-border">
            {guidesFor(track).filter((g) => g.area === guide.id).map((g) => (
              <li key={g.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-4">
                <Link to="/$track/guides/$guideId" params={{ track, guideId: g.id }} className="min-w-0 font-medium text-primary hover:underline">{g.title}</Link>
                <span className="shrink-0 text-xs text-muted-foreground">{kindLabel[g.kind]} · {g.minutes} minutes</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="mb-4 text-xl font-semibold">What maps to what</h2>
        <div className="divide-y divide-border rounded-lg border border-border">
          {rows.map((m) => (
            <div key={m.id} className="grid gap-2 p-4 md:grid-cols-[1fr_1fr_auto] md:items-start md:gap-6">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Authorize.net</p>
                <p>{m.authnet}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Visa Acceptance</p>
                <p className="font-medium">{m.vas}</p>
                <p className="mt-1 text-sm text-muted-foreground">{m.notes}</p>
                <MappingGuideLink mapping={m} track={track} />
                <SideBySideLink mappingId={m.id} track={track} /><ApiCrosswalkLink mappingId={m.id} track={track} />
              </div>
              <EffortBadge effort={m.effort} />
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="text-xl font-semibold">Move checklist</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {count} of {guide.checklist.length} done
          </p>
          <Progress value={(count / guide.checklist.length) * 100} className="mt-2" />
          <ul className="mt-4 space-y-3">
            {guide.checklist.map((c) => (
              <li key={c.id} className="flex items-start gap-3">
                <Checkbox
                  id={c.id}
                  checked={!!done[c.id]}
                  onCheckedChange={(v) => setDone((d) => ({ ...d, [c.id]: v === true }))}
                  className="mt-0.5"
                />
                <label htmlFor={c.id} className="text-sm">{c.label}</label>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-xl font-semibold">Watch out for</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
            {guide.gotchas.map((g) => <li key={g}>{g}</li>)}
          </ul>
        </div>
      </section>

      {guide.code && (
        <section className="space-y-8">
          <h2 className="text-xl font-semibold">Side-by-side examples</h2>
          {guide.code.map((c) => (
            <div key={c.title}>
              <h3 className="mb-2 font-medium">{c.title}</h3>
              <div className="grid gap-4 md:grid-cols-2">
                {([["Authorize.net", c.authnet], ["Visa Acceptance", c.vas]] as const).map(([t, code]) => (
                  <div key={t}>
                    <p className="mb-1 text-xs uppercase tracking-wide text-muted-foreground">{t}</p>
                    <pre className="overflow-x-auto rounded-lg border border-border bg-card p-4 text-xs"><code>{code}</code></pre>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      <p className="text-xs text-muted-foreground">
        Based on public documentation. Verify product details against official Visa Acceptance documentation before acting.
      </p>
    </main>
  );
}
