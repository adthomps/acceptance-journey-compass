import { createFileRoute } from "@tanstack/react-router";
import { resources } from "@/lib/migration/content";

export const Route = createFileRoute("/resources")({
  head: () => ({
    meta: [
      { title: "Resources | Authorize.net to Visa Acceptance" },
      { name: "description", content: "Official Visa Acceptance developer docs, sandbox and SDKs." },
      { property: "og:title", content: "Migration resources" },
      { property: "og:description", content: "Official Visa Acceptance developer docs, sandbox and SDKs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Resources,
});

function Resources() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-semibold">Resources</h1>
      <ul className="mt-6 divide-y divide-border rounded-lg border border-border">
        {resources.map((r) => (
          <li key={r.url} className="p-4">
            <a href={r.url} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">{r.title}</a>
            <p className="text-sm text-muted-foreground">{r.desc}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
