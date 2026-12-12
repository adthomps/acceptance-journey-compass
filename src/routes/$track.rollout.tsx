import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { guideById } from "@/lib/migration/howto";
import { integratorRolloutPhases, rolloutMappingsForPhase } from "@/lib/migration/integrator-rollout";

export const Route = createFileRoute("/$track/rollout")({
  beforeLoad: ({ params }) => { if (params.track !== "integrator") throw notFound(); },
  head: () => ({
    meta: [
      { title: "Integrator merchant rollout plan | Authorize.net to Visa Acceptance" },
      { name: "description", content: "Every merchant guide mapped to a phased integrator rollout with risks, mitigations, next steps and linked technology partner guides." },
      { property: "og:title", content: "Integrator merchant rollout plan" },
      { property: "og:description", content: "A six-phase rollout connecting every merchant move task to the integrator guides, risks and next steps." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: IntegratorRolloutPage,
  notFoundComponent: () => (
    <main className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">Rollout plan not found</h1>
      <p className="mt-2 text-muted-foreground">This reusable rollout plan is available for technology integrator partners.</p>
    </main>
  ),
});

function IntegratorRolloutPage() {
  const phaseCount = integratorRolloutPhases.length;
  const mappingCount = integratorRolloutPhases.reduce((total, phase) => total + rolloutMappingsForPhase(phase.id).length, 0);
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="max-w-3xl">
        <p className="text-sm text-accent-foreground">Tech Integrator Partner · Reusable rollout blueprint</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Move every merchant guide into a phased integrator rollout</h1>
        <p className="mt-3 text-muted-foreground">Use this plan to coordinate your platform work with each merchant's move. Every merchant guide maps to an integrator walkthrough, a specific risk and mitigation, and the next action to take.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button asChild><a href={`#${integratorRolloutPhases[0].id}`}>Start with phase 1</a></Button>
          <Button asChild variant="outline"><Link to="/$track/guides" params={{ track: "integrator" }}>Browse all integrator guides</Link></Button>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">{phaseCount} phases · {mappingCount} merchant guides mapped · progress stays with your team, not in an account</p>
      </div>

      <nav aria-label="Rollout phases" className="mt-8 flex flex-wrap gap-2 border-y border-border py-4">
        {integratorRolloutPhases.map((phase) => (
          <a key={phase.id} href={`#${phase.id}`} className="rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground">
            <span className="mr-1 text-primary">{phase.number}</span>{phase.title}
          </a>
        ))}
      </nav>

      <ol className="mt-10 space-y-12">
        {integratorRolloutPhases.map((phase) => {
          const mappings = rolloutMappingsForPhase(phase.id);
          return (
            <li key={phase.id} id={phase.id} className="scroll-mt-24">
              <section aria-labelledby={`${phase.id}-title`}>
                <div className="grid gap-5 border-t-2 border-primary pt-5 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                  <div>
                    <p className="text-sm font-medium text-primary">Phase {phase.number}</p>
                    <h2 id={`${phase.id}-title`} className="mt-1 text-2xl font-semibold">{phase.title}</h2>
                    <p className="mt-2 text-sm text-muted-foreground">{phase.goal}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">Phase next steps</h3>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{phase.nextSteps.map((step) => <li key={step}>{step}</li>)}</ul>
                  </div>
                </div>

                <div className="mt-5 hidden grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1.2fr)] gap-5 border-b border-border px-1 pb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground lg:grid" aria-hidden="true">
                  <span>Merchant guide</span><span>Integrator guide and next step</span><span>Risk and mitigation</span>
                </div>
                <ul className="divide-y divide-border">
                  {mappings.map((mapping) => {
                    const merchantGuide = guideById("merchant", mapping.merchantGuideId);
                    const integratorGuide = guideById("integrator", mapping.integratorGuideId);
                    if (!merchantGuide || !integratorGuide) return null;
                    return (
                      <li key={mapping.merchantGuideId} className="grid gap-5 py-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1.2fr)]">
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground lg:hidden">Merchant guide</p>
                          <Link to="/$track/guides/$guideId" params={{ track: "merchant", guideId: merchantGuide.id }} className="mt-1 inline-block font-medium text-primary hover:underline lg:mt-0">{merchantGuide.title}</Link>
                          <p className="mt-1 text-xs text-muted-foreground">Merchant task · about {merchantGuide.minutes} min</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground lg:hidden">Integrator guide and next step</p>
                          <Link to="/$track/guides/$guideId" params={{ track: "integrator", guideId: integratorGuide.id }} className="mt-1 inline-block font-medium text-primary hover:underline lg:mt-0">{integratorGuide.title}</Link>
                          <p className="mt-2 text-sm text-muted-foreground"><span className="font-medium text-foreground">Next:</span> {mapping.nextStep}</p>
                        </div>
                        <div className="text-sm">
                          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground lg:hidden">Risk and mitigation</p>
                          <p className="mt-1 lg:mt-0"><span className="font-medium text-destructive">Risk:</span> {mapping.risk}</p>
                          <p className="mt-2 text-muted-foreground"><span className="font-medium text-foreground">Mitigate:</span> {mapping.mitigation}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
