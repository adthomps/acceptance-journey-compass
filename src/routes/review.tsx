import { createFileRoute, Link } from "@tanstack/react-router";
import { resources } from "@/lib/migration/content";
import { howToGuides } from "@/lib/migration/howto";
import { trackLabel } from "@/lib/migration/track";

export const Route = createFileRoute("/review")({
  head: () => ({ meta: [
    { title: "Content review status | Authorize.net to Visa Acceptance" },
    { name: "description", content: "Items still to be confirmed by Visa Acceptance." },
    { property: "og:title", content: "Content review status" },
    { property: "og:description", content: "Items still to be confirmed by Visa Acceptance." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: Review,
});

function Review() {
  const tbd = resources.filter((r) => !r.url);
  const unsourced = howToGuides.filter((g) => !g.sources?.length);
  const sourced = howToGuides.length - unsourced.length;
  return (
    <main className="mx-auto max-w-4xl space-y-10 px-4 py-10">
      <div>
        <h1 className="text-3xl font-semibold">Content review status</h1>
        <p className="mt-2 text-muted-foreground">What still needs confirmation by Visa Acceptance before this guide is shared widely.</p>
        <p className="mt-3 text-sm text-muted-foreground">{sourced} of {howToGuides.length} guides cite official documentation · {unsourced.length} need review · {tbd.length} resources to be determined</p>
      </div>
      <section>
        <h2 className="text-xl font-semibold">Guides without official sources</h2>
        {unsourced.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Every guide cites official documentation.</p> : (
          <ul className="mt-3 divide-y divide-border rounded-lg border border-border">
            {unsourced.map((g) => (
              <li key={`${g.track}-${g.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-4">
                <Link to="/$track/guides/$guideId" params={{ track: g.track, guideId: g.id }} className="min-w-0 font-medium text-primary hover:underline">{g.title}</Link>
                <span className="shrink-0 rounded-full border border-dashed border-border px-2 py-0.5 text-xs text-muted-foreground">{trackLabel[g.track]} · needs review</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="text-xl font-semibold">Resources still to be determined</h2>
        <ul className="mt-3 divide-y divide-border rounded-lg border border-border">
          {tbd.map((r) => <li key={`${r.audience}-${r.title}`} className="p-4"><p className="font-medium">{r.title}</p><p className="text-sm text-muted-foreground">{r.desc}</p></li>)}
        </ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Also to confirm</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          <li>Code snippets marked as pseudo-code, such as webhook signature checks.</li>
          <li>Glossary names and the partner task lists in the move plan builder.</li>
          <li>Generated move plans and Ask answers come from built-in rules and content search, not an artificial intelligence model.</li>
        </ul>
      </section>
    </main>
  );
}
