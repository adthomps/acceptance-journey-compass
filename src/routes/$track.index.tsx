import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { guides } from "@/lib/migration/content";
import { isTrack, trackLabel } from "@/lib/migration/track";

export const Route = createFileRoute("/$track/")({
  head: ({ params }) => {
    const label = isTrack(params.track) ? trackLabel[params.track] : "Move";
    return {
      meta: [
        { title: `${label} move guide | Authorize.net to Visa Acceptance` },
        { name: "description", content: `The ${label.toLowerCase()} guide to moving from Authorize.net to Visa Acceptance Solutions.` },
        { property: "og:title", content: `${label} move guide` },
        { property: "og:description", content: `The ${label.toLowerCase()} guide to moving to Visa Acceptance Solutions.` },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: Home,
});

const cards = {
  merchant: [
    { area: "portal", text: guides["portal"]?.summary },
    { area: "hosted", text: guides["hosted"]?.summary },
    { area: "api", text: guides["api"]?.summary },
    { area: "compare", text: "Every Authorize.net feature you use, side by side with its Visa Acceptance match." },
  ],
  integrator: [
    { area: "integration", text: guides["integration"]?.summary },
    { area: "onboarding", text: guides["onboarding"]?.summary },
    { area: "merchants", text: "What each merchant on your platform has to move: portal, hosted checkout and Application Programming Interfaces (APIs)." },
    { area: "compare", text: "Integrator features plus the merchant features your platform relies on." },
  ],
  acquirer: [
    { area: "portfolio", text: guides["portfolio"]?.summary },
    { area: "merchants", text: "What each merchant in your portfolio has to move: portal, hosted checkout and Application Programming Interfaces (APIs)." },
    { area: "compare", text: "Partner features plus the merchant features your portfolio relies on." },
    { area: "resources", text: "Partner portal, boarding and portfolio reporting resources." },
  ],
} as const;

const titles: Record<string, string> = { portal: "Visa Acceptance for SMB Portal", hosted: "Hosted solutions", api: "Application Programming Interfaces (APIs) & webhooks", compare: "Feature comparison", portfolio: "Partner & portfolio management", merchants: "Your merchants", resources: "Resources", integration: "Platform integration", onboarding: "Merchant onboarding in your product" };

function Home() {
  const { track: raw } = Route.useParams();
  const track = isTrack(raw) ? raw : "merchant";
  return (
    <main className="mx-auto max-w-6xl px-4 py-14">
      <p className="text-sm text-accent-foreground">{trackLabel[track]}</p>
      <h1 className="mt-1 max-w-3xl text-4xl font-semibold tracking-tight">
        {{ merchant: "Move your business to Visa Acceptance, one clear step at a time.", acquirer: "Move your merchant portfolio to Visa Acceptance in planned waves.", integrator: "Move the payments in your platform to Visa Acceptance, then roll out to your merchants." }[track]}
      </h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        {{ merchant: "Answer a few questions about what you use today to get your move plan.", acquirer: "Tell us about your portfolio and boarding today to get a wave-based move plan.", integrator: "Tell us how your platform integrates today to get a pilot and rollout plan." }[track]}
      </p>
      <div className="mt-8 flex flex-wrap gap-2">
        <Button asChild size="lg"><Link to="/$track/assess" params={{ track }}>Start move assessment</Link></Button>
        {track !== "merchant" && <Button asChild size="lg" variant="outline"><Link to="/$track/rollout" params={{ track }}>{track === "integrator" ? "Open merchant rollout plan" : "Open portfolio rollout plan"}</Link></Button>}
        <Button asChild size="lg" variant="ghost"><Link to="/$track/my-move" params={{ track }}>My move</Link></Button>
      </div>
      <div className="mt-14 grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-2">
        {cards[track].map((c) => (
          <Link key={c.area} to="/$track/$area" params={{ track, area: c.area }} className="bg-background p-6 hover:bg-card">
            <h2 className="font-semibold">{titles[c.area]}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{c.text}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
