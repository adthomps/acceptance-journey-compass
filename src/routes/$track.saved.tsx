import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { isTrack } from "@/lib/migration/track";
import { memoryPlanStore, type SavedPlan } from "@/lib/plans/store";

export const Route = createFileRoute("/$track/saved")({
  head: () => ({ meta: [{ title: "Saved plans | Authorize.net to Visa Acceptance" }, { name: "description", content: "Your saved move plans." }, { property: "og:title", content: "Saved plans" }, { property: "og:description", content: "Your saved move plans." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Saved,
});

function Saved() {
  const { track: raw } = Route.useParams();
  const track = isTrack(raw) ? raw : "merchant";
  const user = memoryPlanStore.currentUser();
  const [plans, setPlans] = useState<SavedPlan[] | null>(null);
  useEffect(() => { memoryPlanStore.list(track).then(setPlans); }, [track]);

  async function remove(id: string) { await memoryPlanStore.remove(id); setPlans(await memoryPlanStore.list(track)); }

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div>
        <h1 className="text-3xl font-semibold">Saved plans</h1>
        <p className="mt-2 rounded-md border border-border p-3 text-sm text-muted-foreground">
          Preview: signed in as a demo user ({user?.email}). Plans are kept only until you reload the page.
        </p>
      </div>
      {plans === null ? <p className="text-muted-foreground">Loading…</p> : plans.length === 0 ? (
        <div className="text-muted-foreground">
          <p>No saved {track === "partner" ? "partner" : "merchant"} plans yet.</p>
          <Button asChild className="mt-4"><Link to="/$track/assess" params={{ track }}>Start assessment</Link></Button>
        </div>
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {plans.map((p) => (
            <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-4">
              <div className="min-w-0">
                <Link to="/$track/plan" params={{ track }} search={p.search} className="truncate font-medium text-primary hover:underline">{p.name}</Link>
                <p className="text-sm text-muted-foreground">{new Date(p.createdAt).toLocaleString()}</p>
              </div>
              <Button variant="ghost" onClick={() => remove(p.id)}>Delete</Button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
