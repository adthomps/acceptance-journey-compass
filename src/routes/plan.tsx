import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { memoryPlanStore } from "@/lib/plans/store";
import { ExportMenu } from "@/components/migration/ExportMenu";
import { EffortBadge } from "@/components/migration/EffortBadge";
import { answersSearchSchema } from "@/lib/migration/answers";
import { guides } from "@/lib/migration/content";
import { recommend, type Role, type Team, type Usage } from "@/lib/migration/recommend";

export const Route = createFileRoute("/plan")({
  validateSearch: answersSearchSchema,
  head: () => ({
    meta: [
      { title: "Your migration plan | Authorize.net to Visa Acceptance" },
      { name: "description", content: "A tailored, phased plan to migrate to Visa Acceptance Solutions." },
      { property: "og:title", content: "Your migration plan" },
      { property: "og:description", content: "A phased plan to migrate to Visa Acceptance Solutions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Plan,
});

const areaLink = { portal: "/portal", portfolio: "/portfolio", hosted: "/hosted", api: "/api" } as const;

function Plan() {
  const s = Route.useSearch();
  const [saved, setSaved] = useState(false);
  if (!s.role) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold">No plan yet</h1>
        <p className="mt-2 text-muted-foreground">Answer a few questions to generate your migration plan.</p>
        <Button asChild className="mt-6"><Link to="/assess">Start assessment</Link></Button>
      </main>
    );
  }
  const answers = {
    role: (s.role === "partner" ? "partner" : "merchant") as Role,
    team: (["none", "light", "full"].includes(s.team ?? "") ? s.team : "none") as Team,
    usage: (s.usage ? s.usage.split(",") : []) as Usage[],
    storedCards: s.cards ?? false,
    ...(s.merchants ? { merchants: s.merchants } : {}),
  };
  const r = recommend(answers);

  return (
    <main className="mx-auto max-w-4xl space-y-10 px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-accent-foreground">Recommended path</p>
          <h1 className="text-3xl font-semibold">{r.path}</h1>
        </div>
        <div className="flex gap-2 print:hidden">
          <Button onClick={async () => { await memoryPlanStore.save(r.path, s); setSaved(true); }} disabled={saved}>{saved ? "Saved" : "Save plan"}</Button>
          <ExportMenu input={{ answers, rec: r, areas: r.areas.map((a) => a.id) }} title="Migration plan: Authorize.net to Visa Acceptance" fileBase="migration-plan" />
          <Button asChild variant="ghost"><Link to="/assess">Start over</Link></Button>
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Areas to migrate</h2>
        <div className="divide-y divide-border rounded-lg border border-border">
          {r.areas.map((a) => (
            <div key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-4">
              <div className="min-w-0">
                <Link to={areaLink[a.id]} className="font-medium text-primary hover:underline">{guides[a.id]?.title}</Link>
                <p className="text-sm text-muted-foreground">{guides[a.id]?.summary}</p>
              </div>
              <EffortBadge effort={a.effort} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Phases</h2>
        <ol className="list-decimal space-y-2 pl-5">
          {r.phases.map((p) => <li key={p}>{p}</li>)}
        </ol>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Key risks</h2>
        <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
          {r.risks.map((x) => <li key={x}>{x}</li>)}
        </ul>
      </section>
    </main>
  );
}
