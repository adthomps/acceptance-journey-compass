import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Authorize.net to Visa Acceptance move guide" },
      { name: "description", content: "Choose your path: move your own business, or move a portfolio of merchants, from Authorize.net to Visa Acceptance Solutions." },
      { property: "og:title", content: "Authorize.net to Visa Acceptance move guide" },
      { property: "og:description", content: "Separate move guides for merchants and for partners managing portfolios." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const choices = [
  { track: "merchant", title: "My business", kicker: "Merchant", text: "Move your own payments: Visa Acceptance for SMB Portal, hosted checkout, Pay by Link, invoicing and APIs." },
  { track: "partner", title: "A portfolio of merchants", kicker: "Partner / Portfolio", text: "For partners, ISOs, ISVs and platforms: partner hierarchy, merchant boarding, portfolio keys and move waves." },
] as const;

function Index() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="max-w-3xl text-4xl font-semibold tracking-tight">Move from Authorize.net to Visa Acceptance Solutions.</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">Who are you moving for? Every page, plan and export after this is tailored to your choice. You can switch at any time from the header.</p>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {choices.map((c) => (
          <Link key={c.track} to="/$track" params={{ track: c.track }} className="rounded-lg border border-border bg-card p-6 transition-colors hover:border-primary">
            <p className="text-sm text-accent-foreground">{c.kicker}</p>
            <h2 className="mt-1 text-2xl font-semibold">{c.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{c.text}</p>
            <p className="mt-6 text-sm font-medium text-primary">Start here →</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
