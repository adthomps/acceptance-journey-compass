import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { searchTrack, type SearchHit } from "@/lib/migration/search";
import { areaSegment, isTrack, trackLabel } from "@/lib/migration/track";

export const Route = createFileRoute("/$track/search")({
  validateSearch: z.object({ q: z.string().optional().catch(undefined) }),
  head: () => ({ meta: [
    { title: "Search | Authorize.net to Visa Acceptance" },
    { name: "description", content: "Search guides, feature matches, terms and resources." },
    { property: "og:title", content: "Search the move guide" },
    { property: "og:description", content: "Search guides, feature matches, terms and resources." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: SearchPage,
});

const typeLabel: Record<SearchHit["type"], string> = { guide: "Guide", mapping: "Feature match", glossary: "Term", resource: "Resource" };

function SearchPage() {
  const { track: raw } = Route.useParams();
  const track = isTrack(raw) ? raw : "merchant";
  const { q = "" } = Route.useSearch();
  const navigate = useNavigate();
  const [text, setText] = useState(q);
  const hits = searchTrack(q, track);
  function submit(e: FormEvent) { e.preventDefault(); const v = text.trim(); navigate({ to: "/$track/search", params: { track }, search: v ? { q: v } : {} }); }

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div>
        <p className="text-sm text-accent-foreground">{trackLabel[track]}</p>
        <h1 className="text-3xl font-semibold">Search</h1>
        <p className="mt-2 text-muted-foreground">Guides, feature matches, terms and resources for this path. <Link to="/$track/glossary" params={{ track }} className="text-primary hover:underline">See the full glossary</Link></p>
      </div>
      <form onSubmit={submit} role="search" className="flex gap-2">
        <Input aria-label="Search terms" value={text} onChange={(e) => setText(e.target.value)} placeholder="For example, recurring billing or webhooks" />
        <Button type="submit">Search</Button>
      </form>
      {!q ? <p className="text-sm text-muted-foreground">Type a feature or task, such as "saved cards" or "pay by link".</p>
        : hits.length === 0 ? <p role="status" className="py-8 text-center text-muted-foreground">No results for "{q}". Try fewer or different words.</p>
        : (
          <>
            <p role="status" className="text-sm text-muted-foreground">{hits.length} result{hits.length === 1 ? "" : "s"} for "{q}"</p>
            <ul className="divide-y divide-border rounded-lg border border-border">
              {hits.map((h) => (
                <li key={`${h.type}-${h.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 p-4">
                  <div className="min-w-0">
                    <HitTitle hit={h} track={track} />
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{h.text}</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">{typeLabel[h.type]}</span>
                </li>
              ))}
            </ul>
          </>
        )}
    </main>
  );
}

function HitTitle({ hit, track }: { hit: SearchHit; track: "merchant" | "acquirer" | "integrator" }) {
  const cls = "font-medium text-primary hover:underline";
  if (hit.type === "guide") return <Link to="/$track/guides/$guideId" params={{ track, guideId: hit.id }} className={cls}>{hit.title}</Link>;
  if (hit.type === "mapping") return <Link to="/$track/$area" params={{ track, area: areaSegment(track, hit.area) }} className={cls}>{hit.title}</Link>;
  if (hit.type === "glossary") return <Link to="/$track/glossary" params={{ track }} className={cls}>{hit.title}</Link>;
  return hit.url ? <a href={hit.url} target="_blank" rel="noreferrer" className={cls}>{hit.title}<span className="sr-only"> (opens in a new tab)</span></a> : <span className="font-medium">{hit.title} <span className="text-xs text-muted-foreground">(To be determined)</span></span>;
}
