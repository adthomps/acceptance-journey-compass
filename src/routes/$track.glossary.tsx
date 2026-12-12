import { createFileRoute } from "@tanstack/react-router";
import { glossaryFor } from "@/lib/migration/glossary";
import { isTrack, trackLabel } from "@/lib/migration/track";

export const Route = createFileRoute("/$track/glossary")({
  head: () => ({ meta: [
    { title: "Glossary | Authorize.net to Visa Acceptance" },
    { name: "description", content: "Authorize.net terms and their Visa Acceptance names." },
    { property: "og:title", content: "Authorize.net to Visa Acceptance glossary" },
    { property: "og:description", content: "Authorize.net terms and their Visa Acceptance names." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Glossary,
});

function Glossary() {
  const { track: raw } = Route.useParams();
  const track = isTrack(raw) ? raw : "merchant";
  const terms = glossaryFor(track);
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <div>
        <p className="text-sm text-accent-foreground">{trackLabel[track]}</p>
        <h1 className="text-3xl font-semibold">Glossary</h1>
        <p className="mt-2 text-muted-foreground">What Authorize.net called it, and what to look for in Visa Acceptance. Names need confirmation by Visa Acceptance.</p>
      </div>
      <dl className="divide-y divide-border rounded-lg border border-border">
        {terms.map((t) => (
          <div key={t.authnet} className="grid gap-1 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.4fr)] sm:gap-4">
            <dt className="font-medium">{t.authnet}</dt>
            <dd className="text-primary">{t.vas}</dd>
            <dd className="text-sm text-muted-foreground">{t.meaning}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
