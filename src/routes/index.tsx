import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Authorize.net to Visa Acceptance migration guide" },
      { name: "description", content: "Plan your move from Authorize.net to Visa Acceptance Solutions: portal, partner portfolios, hosted checkout and APIs." },
      { property: "og:title", content: "Authorize.net to Visa Acceptance migration guide" },
      { property: "og:description", content: "Plan your move from Authorize.net to Visa Acceptance Solutions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const areas = [
  { to: "/portal", title: "Business Center portal", text: "Virtual terminal, transaction search, reporting and user management." },
  { to: "/portfolio", title: "Partners & portfolios", text: "Board and manage many merchants with hierarchy, roles and the Boarding API." },
  { to: "/hosted", title: "Hosted solutions", text: "Unified Checkout, Pay by Link, Invoicing and recurring billing." },
  { to: "/api", title: "APIs & webhooks", text: "REST Payments API, Microform, Token Management and webhooks." },
] as const;

function Index() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="max-w-3xl text-4xl font-semibold tracking-tight">
        Move from Authorize.net to Visa Acceptance Solutions, one clear step at a time.
      </h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        Answer a few questions to get a migration path for your business or portfolio, then follow side-by-side mappings and checklists.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild size="lg"><Link to="/assess">Start migration assessment</Link></Button>
        <Button asChild size="lg" variant="outline"><Link to="/compare">Browse the comparison</Link></Button>
      </div>
      <div className="mt-16 grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-2">
        {areas.map((a) => (
          <Link key={a.to} to={a.to} className="bg-background p-6 hover:bg-card">
            <h2 className="font-semibold">{a.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{a.text}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
