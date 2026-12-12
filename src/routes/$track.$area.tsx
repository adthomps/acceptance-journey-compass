import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AreaGuidePage } from "@/components/migration/AreaGuidePage";
import { EffortBadge } from "@/components/migration/EffortBadge";
import { guides, mappings } from "@/lib/migration/content";
import { isTrack, trackAreas, trackLabel } from "@/lib/migration/track";

export const Route = createFileRoute("/$track/$area")({
  beforeLoad: ({ params }) => {
    if (!isTrack(params.track) || !trackAreas[params.track].includes(params.area)) throw notFound();
  },
  head: ({ params }) => {
    const title = params.area === "merchants" ? "Your merchants" : (guides[params.area]?.title ?? "Guide");
    const desc = params.area === "merchants" ? "What merchants in your portfolio need to move." : (guides[params.area]?.summary ?? "");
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
  component: Page,
  notFoundComponent: () => (
    <main className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">This page isn't part of this guide</h1>
      <p className="mt-2 text-muted-foreground">Use the links in the header, or switch between Merchant and Partner.</p>
    </main>
  ),
});

function Page() {
  const { track: raw, area } = Route.useParams();
  const track = isTrack(raw) ? raw : "merchant";
  if (area === "merchants") return <Merchants track={track} />;
  const guide = guides[area];
  if (!guide) return null;
  return <AreaGuidePage guide={guide} track={track} />;
}

function Merchants({ track }: { track: "acquirer" | "integrator" | "merchant" }) {
  return (
    <main className="mx-auto max-w-6xl space-y-10 px-4 py-10">
      <div>
        <p className="text-sm text-accent-foreground">{trackLabel[track]}</p>
        <h1 className="mt-1 text-3xl font-semibold">Your merchants</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">What each merchant you serve moves, so you can size waves and brief merchants. Their portal, hosted and direct integration work happens per merchant account.</p>
      </div>
      {(["portal", "hosted", "api"] as const).map((id) => {
        const g = guides[id];
        if (!g) return null;
        return (
          <section key={id}>
            <h2 className="text-xl font-semibold">{g.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{g.summary}</p>
            <ul className="mt-3 divide-y divide-border rounded-lg border border-border">
              {mappings.filter((m) => m.area === id).map((m) => (
                <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 p-3 text-sm">
                  <div className="min-w-0"><span className="text-muted-foreground">{m.authnet}</span> → <span className="font-medium">{m.vas}</span></div>
                  <EffortBadge effort={m.effort} />
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm text-muted-foreground">Watch out: {g.gotchas[0]}</p>
          </section>
        );
      })}
      <Link to="/$track/compare" params={{ track }} className="text-sm text-primary hover:underline">See every row in the comparison →</Link>
    </main>
  );
}
