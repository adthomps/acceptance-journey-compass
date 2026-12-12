import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { parseBlueprint, type ImportedBlueprint } from "@/lib/export/import";
import { guideById } from "@/lib/migration/howto";
import { isPartner, isTrack, trackLabel } from "@/lib/migration/track";
import { startedGuides, useProgressVersion } from "@/lib/plans/progress";
import { memoryPlanStore, type SavedPlan } from "@/lib/plans/store";

export const Route = createFileRoute("/$track/my-move")({
  head: () => ({ meta: [
    { title: "My move | Authorize.net to Visa Acceptance" },
    { name: "description", content: "Your plans, guide progress and next step in one place." },
    { property: "og:title", content: "My move" },
    { property: "og:description", content: "Plans, guide progress and the next step for your Visa Acceptance move." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: MyMove,
});

function MyMove() {
  const { track: raw } = Route.useParams();
  const track = isTrack(raw) ? raw : "merchant";
  useProgressVersion();
  const started = startedGuides(track)
    .map((p) => ({ ...p, guide: guideById(track, p.guideId) }))
    .filter((p) => p.guide !== undefined);
  const [plans, setPlans] = useState<SavedPlan[] | null>(null);
  useEffect(() => { memoryPlanStore.list(track).then(setPlans); }, [track]);
  const [imported, setImported] = useState<ImportedBlueprint | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const r = parseBlueprint(await file.text());
    if (r.ok) { setImported(r.blueprint); setImportError(null); } else { setImported(null); setImportError(r.error); }
    e.target.value = "";
  }

  const resume = started.find((p) => p.guide && p.done.length < p.guide.steps.length);

  return (
    <main className="mx-auto max-w-4xl space-y-10 px-4 py-10">
      <div>
        <p className="text-sm text-accent-foreground">{trackLabel[track]}</p>
        <h1 className="text-3xl font-semibold">My move</h1>
        <p className="mt-2 text-muted-foreground">Your plans, guide progress and next step. Preview: kept for this visit only, signed in as a demo user.</p>
      </div>

      <section aria-labelledby="next-title" className="rounded-lg border border-primary/60 p-5">
        <h2 id="next-title" className="text-lg font-semibold">What to do next</h2>
        {resume?.guide ? (
          <>
            <p className="mt-1 text-sm text-muted-foreground">Continue where you left off: {resume.done.length} of {resume.guide.steps.length} steps done.</p>
            <Button asChild className="mt-3"><Link to="/$track/guides/$guideId" params={{ track, guideId: resume.guide.id }}>Continue: {resume.guide.title}</Link></Button>
          </>
        ) : plans && plans.length > 0 ? (
          <>
            <p className="mt-1 text-sm text-muted-foreground">Open your latest plan and start its first guide.</p>
            <Button asChild className="mt-3"><Link to="/$track/plan" params={{ track }} search={plans[0]?.search ?? {}}>Open {plans[0]?.name}</Link></Button>
          </>
        ) : (
          <>
            <p className="mt-1 text-sm text-muted-foreground">Start with the Move Assessment. It takes about a minute.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button asChild><Link to="/$track/assess" params={{ track }}>Start move assessment</Link></Button>
              {isPartner(track) && <Button asChild variant="outline"><Link to="/$track/rollout" params={{ track }}>Open rollout plan</Link></Button>}
            </div>
          </>
        )}
      </section>

      <section aria-labelledby="progress-title">
        <h2 id="progress-title" className="text-xl font-semibold">Guide progress</h2>
        {started.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No guides started yet. Tick steps in any guide and they show up here. <Link to="/$track/guides" params={{ track }} className="text-primary hover:underline">Browse guides</Link></p>
        ) : (
          <ul className="mt-3 divide-y divide-border rounded-lg border border-border">
            {started.map((p) => p.guide && (
              <li key={p.guideId} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-4">
                <Link to="/$track/guides/$guideId" params={{ track, guideId: p.guideId }} className="min-w-0 truncate font-medium text-primary hover:underline">{p.guide.title}</Link>
                <span className="shrink-0 text-sm text-muted-foreground">{p.done.length} of {p.guide.steps.length} steps</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="plans-title">
        <h2 id="plans-title" className="text-xl font-semibold">Saved plans</h2>
        {plans === null ? <p className="mt-2 text-sm text-muted-foreground">Loading…</p> : plans.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No saved plans yet. Use <span className="text-foreground">Save plan</span> on a move plan.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border rounded-lg border border-border">
            {plans.map((p) => (
              <li key={p.id} className="p-4"><Link to="/$track/plan" params={{ track }} search={p.search} className="font-medium text-primary hover:underline">{p.name}</Link></li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="import-title">
        <h2 id="import-title" className="text-xl font-semibold">Open an exported blueprint</h2>
        <p className="mt-1 text-sm text-muted-foreground">Pick a JavaScript Object Notation (JSON) blueprint you exported earlier to reopen its plan. The file stays in your browser.</p>
        <label className="mt-3 block text-sm">
          <span className="sr-only">Blueprint file</span>
          <input type="file" accept="application/json,.json" onChange={onFile} className="text-sm file:mr-3 file:rounded-md file:border file:border-border file:bg-card file:px-3 file:py-1.5 file:text-foreground" />
        </label>
        {importError && <p role="alert" className="mt-3 text-sm text-destructive">{importError}</p>}
        {imported && (
          <div role="status" className="mt-4 space-y-3 rounded-lg border border-border p-4 text-sm">
            <p className="font-medium">Blueprint opened · {trackLabel[imported.track]}</p>
            {imported.planSearch && <Link to="/$track/plan" params={{ track: imported.track }} search={imported.planSearch} className="block text-primary hover:underline">Open the phased move plan</Link>}
            {imported.guide && <Link to="/$track/guides/$guideId" params={{ track: imported.track, guideId: imported.guide.id }} className="block text-primary hover:underline">Open the guide: {imported.guide.title}</Link>}
            {imported.aiPlan && (
              <div>
                <p className="text-muted-foreground">{imported.aiPlan.summary}</p>
                <ol className="mt-2 list-decimal space-y-1 pl-5">{imported.aiPlan.steps.map((st) => (
                  <li key={st.priority}>{st.guideId && guideById(imported.track, st.guideId)
                    ? <Link to="/$track/guides/$guideId" params={{ track: imported.track, guideId: st.guideId }} className="text-primary hover:underline">{st.title}</Link>
                    : st.title}</li>
                ))}</ol>
              </div>
            )}
            {!imported.planSearch && !imported.guide && !imported.aiPlan && <p className="text-muted-foreground">This blueprint has no plan or guide to reopen.</p>}
          </div>
        )}
      </section>
    </main>
  );
}
