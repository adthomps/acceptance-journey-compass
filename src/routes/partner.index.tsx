import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/partner/")({
  head: () => ({
    meta: [
      { title: "Choose your partner type | Authorize.net to Visa Acceptance" },
      { name: "description", content: "Acquiring partners and technology integrator partners each get their own move guide." },
      { property: "og:title", content: "Choose your partner type" },
      { property: "og:description", content: "Separate move guides for acquiring partners and technology integrator partners." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PartnerType,
});

const types = [
  { track: "acquirer", title: "Acquiring Partner", text: "Independent Sales Organizations (ISOs), resellers and acquirers that board, underwrite and manage a portfolio of merchants: hierarchy, boarding, portfolio keys and move waves." },
  { track: "integrator", title: "Technology Integrator Partner", text: "Independent Software Vendors (ISVs), platforms, carts and developers that build payments into software used by many merchants: credentials, platform rewrite, onboarding and rollout." },
] as const;

function PartnerType() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16">
      <p className="text-sm text-accent-foreground">Partner</p>
      <h1 className="mt-1 max-w-3xl text-4xl font-semibold tracking-tight">What kind of partner are you?</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">Every page after this is tailored to your partner type. You can switch at any time from the header.</p>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {types.map((t) => (
          <Link key={t.track} to="/$track" params={{ track: t.track }} className="rounded-lg border border-border bg-card p-6 transition-colors hover:border-primary">
            <h2 className="text-2xl font-semibold">{t.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{t.text}</p>
            <p className="mt-6 text-sm font-medium text-primary">Start here →</p>
          </Link>
        ))}
      </div>
      <Link to="/" className="mt-8 inline-block text-sm text-primary hover:underline">← Not a partner? Back to the start</Link>
    </main>
  );
}
