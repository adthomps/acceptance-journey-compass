import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { areaSegment, isTrack, trackLabel } from "@/lib/migration/track";
import { localProvider, type AssistantAnswer } from "@/lib/assistant/provider";

export const Route = createFileRoute("/$track/ask")({
  head: () => ({ meta: [{ title: "Ask the move assistant | Authorize.net to Visa Acceptance" }, { name: "description", content: "Ask free-form questions about moving to Visa Acceptance Solutions." }, { property: "og:title", content: "Ask the move assistant" }, { property: "og:description", content: "Ask questions about moving to Visa Acceptance Solutions." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Assistant,
});

type Turn = { q: string; a?: AssistantAnswer; error?: string };

function Assistant() {
  const { track: raw } = Route.useParams();
  const track = isTrack(raw) ? raw : "merchant";
  const [q, setQ] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const question = q.trim();
    if (!question || busy) return;
    setBusy(true); setQ("");
    try { const a = await localProvider.ask(question, track); setTurns((t) => [...t, { q: question, a }]); }
    catch { setTurns((t) => [...t, { q: question, error: "The assistant is unavailable right now." }]); }
    finally { setBusy(false); }
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div>
        <h1 className="text-3xl font-semibold">Ask the assistant</h1>
        <p className="mt-2 rounded-md border border-border p-3 text-sm text-muted-foreground">
          Preview: answers come from a simple search of the {trackLabel[track]} guide, not an artificial intelligence model yet.
        </p>
      </div>
      {turns.length === 0 && <p className="text-muted-foreground">Try “How do I move recurring billing?” or “What replaces Silent Post?”</p>}
      <ul className="space-y-4">
        {turns.map((t, i) => (
          <li key={i} className="space-y-2">
            <p className="font-medium">{t.q}</p>
            {t.error ? <p className="text-destructive">{t.error}</p> : (
              <div className="rounded-md border border-border p-4 text-sm">
                <p className="whitespace-pre-line">{t.a?.text}</p>
                {!!t.a?.sources.length && (
                  <p className="mt-3 text-muted-foreground">Sources: {t.a.sources.map((s, j) => s.guideId ? (
                    <Link key={j} to="/$track/guides/$guideId" params={{ track, guideId: s.guideId }} className="mr-2 text-primary hover:underline">{s.label}</Link>
                  ) : (
                    <Link key={j} to="/$track/$area" params={{ track, area: areaSegment(track, s.area) }} className="mr-2 text-primary hover:underline">{s.label}</Link>
                  ))}</p>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
      <form onSubmit={onSubmit} className="space-y-2">
        <Textarea aria-label="Your question" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about the portal, hosted pages, direct integrations or partners…" />
        <Button type="submit" disabled={busy || !q.trim()}>{busy ? "Thinking…" : "Ask"}</Button>
      </form>
    </main>
  );
}
