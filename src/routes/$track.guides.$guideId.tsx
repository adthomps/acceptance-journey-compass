import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CustomerMappingReference } from "@/components/migration/CustomerMappingReference";
import { hasCustomerMapping } from "@/lib/migration/customer-mapping";
import { ExportMenu } from "@/components/migration/ExportMenu";
import { HowToSteps } from "@/components/migration/HowToSteps";
import { OperationalRunbook } from "@/components/migration/OperationalRunbook";
import { Button } from "@/components/ui/button";
import { guideById, kindLabel } from "@/lib/migration/howto";
import { runbookForGuide } from "@/lib/migration/runbooks";
import { isTrack } from "@/lib/migration/track";

export const Route = createFileRoute("/$track/guides/$guideId")({
  beforeLoad: ({ params }) => {
    if (!isTrack(params.track) || !guideById(params.track, params.guideId)) throw notFound();
  },
  head: ({ params }) => {
    const g = isTrack(params.track) ? guideById(params.track, params.guideId) : undefined;
    const title = g?.title ?? "Guide";
    const desc = g?.summary ?? "Step-by-step move guide.";
    return {
      meta: [
        { title: `${title} | Authorize.net to Visa Acceptance` },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: GuidePage,
  notFoundComponent: () => (
    <main className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">Guide not found</h1>
      <p className="mt-2 text-muted-foreground">This guide isn't part of this path. Open Guides in the header to see what's available.</p>
    </main>
  ),
});

function GuidePage() {
  const { track: raw, guideId } = Route.useParams();
  const track = isTrack(raw) ? raw : "merchant";
  const g = guideById(track, guideId);
  if (!g) return null;
  const runbook = runbookForGuide(g.id);
  const related = g.related.map((id) => guideById(track, id)).filter((x) => x !== undefined);
  return (
    <main className="mx-auto max-w-3xl space-y-10 px-4 py-10">
      <div>
        <nav aria-label="Breadcrumb" className="flex flex-wrap gap-x-2 text-sm text-muted-foreground">
          <Link to="/$track/my-move" params={{ track }} className="text-primary hover:underline">My move</Link><span aria-hidden="true">/</span>
          <Link to="/$track/guides" params={{ track }} className="text-primary hover:underline">All guides</Link>
        </nav>
        <p className="mt-4 text-sm text-accent-foreground">{kindLabel[g.kind]}{runbook ? " · Interactive runbook" : ""} · about {g.minutes} minutes</p>
        <h1 className="mt-1 text-3xl font-semibold">{g.title}</h1>
        <p className="mt-2 text-muted-foreground">{g.summary}</p>
        {g.risk && <p role="note" className="mt-4 rounded-md border border-destructive/50 p-3 text-sm">{g.risk}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {g.primaryAction && (
            <Button asChild>
              <a href={g.primaryAction.url} target="_blank" rel="noreferrer">
                {g.primaryAction.label}<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
          )}
          {g.secondaryAction && (
            <Button asChild variant="outline">
              <a href={g.secondaryAction.url} target="_blank" rel="noreferrer">
                {g.secondaryAction.label}<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
          )}
          <ExportMenu input={{ track, areas: [g.area], howto: g }} title={g.title} fileBase={`${g.id}-guide`} />
        </div>
      </div>
      {runbook ? <OperationalRunbook guide={g} definition={runbook} /> : (
        <>
          <section>
            <h2 className="text-xl font-semibold">Before you start</h2>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{g.prerequisites.map((p) => <li key={p}>{p}</li>)}</ul>
          </section>
          <section>
            <h2 className="mb-2 text-xl font-semibold">Steps</h2>
            <HowToSteps steps={g.steps} track={track} guideId={g.id} />
          </section>
          <section>
            <h2 className="text-xl font-semibold">How to confirm it worked</h2>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{g.verify.map((v) => <li key={v}>{v}</li>)}</ul>
          </section>
        </>
      )}
      {hasCustomerMapping(g.id) && <CustomerMappingReference />}
      {g.sources?.length ? (
        <section>
          <h2 className="text-xl font-semibold">Official Visa Acceptance documentation</h2>
          <p className="mt-2 text-sm text-muted-foreground">Use these sources with the steps above. Available settings can vary by account, contract and role.</p>
          <ul className="mt-3 space-y-2">{g.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline">
                {source.label}<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}</ul>
        </section>
      ) : null}
      {related.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold">Related guides</h2>
          <ul className="mt-3 space-y-1">{related.map((r) => (
            <li key={r.id}><Link to="/$track/guides/$guideId" params={{ track, guideId: r.id }} className="text-primary hover:underline">{r.title}</Link></li>
          ))}</ul>
        </section>
      )}
      <p className="text-xs text-muted-foreground">{g.sources?.length ? "Steps and menu paths follow the linked official documentation. Confirm account-specific options with Visa Acceptance before processing live payments." : "Drafted from public information. Screen names and menu paths need confirmation against official Visa Acceptance documentation."}</p>
    </main>
  );
}
