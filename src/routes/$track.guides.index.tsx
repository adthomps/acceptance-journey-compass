import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { guidesFor, kindLabel } from "@/lib/migration/howto";
import { isTrack, trackLabel } from "@/lib/migration/track";
import type { GuideKind } from "@/lib/migration/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/$track/guides/")({
  validateSearch: z.object({ kind: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Step-by-step guides | Authorize.net to Visa Acceptance" },
      { name: "description", content: "Numbered walkthroughs for the portal, low-code options and Application Programming Interfaces (APIs) when moving from Authorize.net." },
      { property: "og:title", content: "Step-by-step guides" },
      { property: "og:description", content: "Numbered walkthroughs for moving from Authorize.net to Visa Acceptance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Guides,
});

const kinds: GuideKind[] = ["portal", "lowcode", "api"];

function Guides() {
  const { track: raw } = Route.useParams();
  const track = isTrack(raw) ? raw : "merchant";
  const { kind: rawKind } = Route.useSearch();
  const kind = kinds.find((k) => k === rawKind);
  const all = guidesFor(track);
  const available = kinds.filter((k) => all.some((g) => g.kind === k));
  const list = guidesFor(track, kind);
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <div>
        <p className="text-sm text-accent-foreground">{trackLabel[track]}</p>
        <h1 className="text-3xl font-semibold">Step-by-step guides</h1>
        <p className="mt-2 text-muted-foreground">Numbered walkthroughs for each task. Drafted from public information: verify against official Visa Acceptance documentation.</p>
      </div>
      <div className="flex flex-wrap gap-1" role="group" aria-label="Guide type">
        {[undefined, ...available].map((k) => (
          <Link key={k ?? "all"} to="/$track/guides" params={{ track }} search={k ? { kind: k } : {}}
            className={cn("rounded-md px-3 py-1.5 text-sm", kind === k ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground")}>
            {k ? kindLabel[k] : "All"}
          </Link>
        ))}
      </div>
      {list.length === 0 ? <p className="py-10 text-center text-muted-foreground">No guides of this type for this path yet.</p> : (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {list.map((g) => (
            <li key={g.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 p-4">
              <div className="min-w-0">
                <Link to="/$track/guides/$guideId" params={{ track, guideId: g.id }} className="font-medium text-primary hover:underline">{g.title}</Link>
                <p className="mt-1 text-sm text-muted-foreground">{g.summary}</p>
              </div>
              <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">{kindLabel[g.kind]} · {g.minutes} minutes</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
