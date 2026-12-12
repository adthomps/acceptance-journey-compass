import { createFileRoute, Link } from "@tanstack/react-router";
import { sideBySideTasks, type SidePath } from "@/lib/migration/side-by-side";
import { isTrack, trackLabel } from "@/lib/migration/track";

export const Route = createFileRoute("/$track/side-by-side")({
  head: () => ({ meta: [
    { title: "Side by side portal steps | Authorize.net to Visa Acceptance" },
    { name: "description", content: "Everyday tasks in the Authorize.net Merchant Interface next to the same task in the Visa Acceptance for SMB Portal." },
    { property: "og:title", content: "Side by side portal steps" },
    { property: "og:description", content: "Everyday tasks in Authorize.net next to the same task in Visa Acceptance for SMB." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: SideBySide,
});

function Column({ who, side }: { who: string; side: SidePath }) {
  return (
    <div className="min-w-0 space-y-2 rounded-md border border-border p-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{who}</p>
      <p className="font-medium text-primary">{side.path}</p>
      <ol className="list-decimal space-y-1 pl-5 text-sm">{side.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <a href={side.source.url} target="_blank" rel="noreferrer" className="inline-block text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground">Source: {side.source.label}</a>
    </div>
  );
}

function SideBySide() {
  const { track: raw } = Route.useParams();
  const track = isTrack(raw) ? raw : "merchant";
  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <div>
        <p className="text-sm text-accent-foreground">{trackLabel[track]}</p>
        <h1 className="text-3xl font-semibold">Side by side portal steps</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          The same everyday task in the Authorize.net Merchant Interface (New Experience 2.0) and in the Visa Acceptance for SMB Portal. Each path comes from the official help page linked under it.
          {track !== "merchant" && " Share these with your merchants."}
        </p>
        <nav aria-label="Tasks" className="mt-4 flex flex-wrap gap-2">
          {sideBySideTasks.map((t) => <a key={t.id} href={`#${t.id}`} className="rounded-full border border-border px-3 py-1 text-sm hover:border-primary">{t.title}</a>)}
        </nav>
      </div>
      {sideBySideTasks.map((t, i) => (
        <section key={t.id} id={t.id} className="scroll-mt-24 space-y-3">
          <h2 className="text-xl font-semibold">{i + 1}. {t.title}</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <Column who="Before: Authorize.net" side={t.authnet} />
            <div className="min-w-0 space-y-2"><Column who="Now: Visa Acceptance for SMB Portal" side={t.vas} /><Link to="/$track/portal-walkthrough/$taskId" params={{ track, taskId: t.id }} className="block text-sm font-medium text-primary underline-offset-4 hover:underline">Open SMB portal walkthrough: {t.title}</Link></div>
          </div>
          <p className="text-sm text-accent-foreground">Watch out: <span className="text-muted-foreground">{t.watch}</span></p>
        </section>
      ))}
      <p className="text-sm text-muted-foreground">Looking for more? <Link to="/$track/compare" params={{ track }} className="text-primary underline underline-offset-4">Open the feature comparison</Link>.</p>
    </main>
  );
}
