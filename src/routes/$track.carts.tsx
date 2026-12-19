import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { EffortBadge } from "@/components/migration/EffortBadge";
import { carts, mappings, isvReplacements } from "@/lib/migration/content";
import { IsvReplacementTable } from "@/components/migration/IsvReplacementTable";
import { guideById } from "@/lib/migration/howto";

export const Route = createFileRoute("/$track/carts")({
  beforeLoad: ({ params }) => { if (params.track !== "merchant") throw notFound(); },
  head: () => ({
    meta: [
      { title: "Shopping carts and platforms | Authorize.net to Visa Acceptance" },
      { name: "description", content: "Move Shopify, WooCommerce, OpenCart, Adobe Commerce or Salesforce Commerce Cloud payments from Authorize.net to Visa Acceptance." },
      { property: "og:title", content: "Shopping carts and platforms" },
      { property: "og:description", content: "Step-by-step guides to switch your cart's payments to Visa Acceptance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Carts,
  notFoundComponent: () => (
    <main className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">This page is for merchants</h1>
      <p className="mt-2 text-muted-foreground">Shopping cart guides are part of the merchant guide.</p>
    </main>
  ),
});

function Carts() {
  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <div>
        <p className="text-sm text-accent-foreground">Merchant</p>
        <h1 className="text-3xl font-semibold">Shopping carts and platforms</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">Check the current SMB replacement listings below, then use a move guide where available. Earlier package walkthroughs are marked where their installation steps need checking against the new SMB version.</p>
      </div>
      <IsvReplacementTable items={isvReplacements} />
      <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-2">
        {carts.map((c) => {
          const g = guideById("merchant", c.guideId);
          const effort = mappings.find((m) => m.id === `cart-${c.id}`)?.effort;
          return (
            <Link key={c.id} to="/$track/guides/$guideId" params={{ track: "merchant", guideId: c.guideId }} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 bg-background p-6 hover:bg-card">
              <div className="min-w-0">
                <h2 className="font-semibold">{c.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{c.desc}</p>
                {g && <p className="mt-2 text-xs text-muted-foreground">{g.steps.length} steps · about {g.minutes} minutes</p>}
              </div>
              {effort && <EffortBadge effort={effort} />}
            </Link>
          );
        })}
      </div>
    </main>
  );
}
