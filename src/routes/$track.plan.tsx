import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { memoryPlanStore } from "@/lib/plans/store";
import { ExportMenu } from "@/components/migration/ExportMenu";
import { EffortBadge } from "@/components/migration/EffortBadge";
import { answersSearchSchema } from "@/lib/migration/answers";
import { cartById, guides } from "@/lib/migration/content";
import { recommendForTrack, type Boarding, type CredentialModel, type IntegrationType, type Team, type Usage } from "@/lib/migration/recommend";
import { areaSegment, isTrack, trackLabel } from "@/lib/migration/track";

export const Route = createFileRoute("/$track/plan")({
  validateSearch: answersSearchSchema,
  head: () => ({
    meta: [
      { title: "Your move plan | Authorize.net to Visa Acceptance" },
      { name: "description", content: "A tailored, phased plan to move to Visa Acceptance Solutions." },
      { property: "og:title", content: "Your move plan" },
      { property: "og:description", content: "A phased plan to move to Visa Acceptance Solutions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Plan,
});

function Plan() {
  const s = Route.useSearch();
  const { track: raw } = Route.useParams();
  const track = isTrack(raw) ? raw : "merchant";
  const [saved, setSaved] = useState(false);
  if (!s.team) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold">No plan yet</h1>
        <p className="mt-2 text-muted-foreground">Answer a few questions to generate your move plan.</p>
        <Button asChild className="mt-6"><Link to="/$track/assess" params={{ track }}>Start assessment</Link></Button>
      </main>
    );
  }
  const answers = {
    team: (["none", "light", "full"].includes(s.team ?? "") ? s.team : "none") as Team,
    usage: (s.usage ? s.usage.split(",") : []) as Usage[],
    storedCards: s.cards ?? false,
    ...(track !== "merchant" && s.merchants ? { merchants: s.merchants } : {}),
    ...(track === "acquirer" && ["manual", "api", "both"].includes(s.boarding ?? "") ? { boarding: s.boarding as Boarding } : {}),
    ...(track === "integrator" && ["api", "hosted", "plugin"].includes(s.integration ?? "") ? { integration: s.integration as IntegrationType } : {}),
    ...(track === "integrator" && ["per-merchant", "partner"].includes(s.credentials ?? "") ? { credentials: s.credentials as CredentialModel } : {}),
    ...(track === "merchant" && s.cart && cartById(s.cart) ? { cart: cartById(s.cart)!.id } : {}),
    ...(["portal", "api", "both"].includes(s.arbHow ?? "") ? { arbHow: s.arbHow as "portal" | "api" | "both" } : {}),
    ...(["portal", "api", "both"].includes(s.cimHow ?? "") ? { cimHow: s.cimHow as "portal" | "api" | "both" } : {}),
  };
  const r = recommendForTrack(track, answers);
  const cart = "cart" in answers && answers.cart ? cartById(answers.cart) : undefined;

  return (
    <main className="mx-auto max-w-4xl space-y-10 px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-accent-foreground">{trackLabel[track]} · Recommended path</p>
          <h1 className="text-3xl font-semibold">{r.path}</h1>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button onClick={async () => { await memoryPlanStore.save(track, r.path, s); setSaved(true); }} disabled={saved}>{saved ? "Saved" : "Save plan"}</Button>
          <ExportMenu input={{ track, answers: { ...answers, role: track === "merchant" ? "merchant" : "partner" }, rec: r, areas: r.areas.map((a) => a.id) }} title="Move plan: Authorize.net to Visa Acceptance" fileBase="move-plan" />
          <Button asChild variant="outline"><Link to="/$track/ai-plan" params={{ track }} search={s}>Build a detailed move plan</Link></Button>
          <Button asChild variant="ghost"><Link to="/$track/assess" params={{ track }}>Start over</Link></Button>
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Areas to move</h2>
        <div className="divide-y divide-border rounded-lg border border-border">
          {r.areas.map((a) => (
            <div key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-4">
              <div className="min-w-0">
                <Link to="/$track/$area" params={{ track, area: areaSegment(track, a.id) }} className="font-medium text-primary hover:underline">{guides[a.id]?.title}</Link>
                <p className="text-sm text-muted-foreground">{guides[a.id]?.summary}</p>
              </div>
              <EffortBadge effort={a.effort} />
            </div>
          ))}
        </div>
      </section>

      {cart && (
        <section>
          <h2 className="mb-3 text-xl font-semibold">Your shopping cart</h2>
          <p className="text-muted-foreground">{cart.desc} <Link to="/$track/guides/$guideId" params={{ track, guideId: cart.guideId }} className="text-primary hover:underline">Open the {cart.name} guide</Link></p>
        </section>
      )}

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
