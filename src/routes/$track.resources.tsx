import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";

import { resourcesFor } from "@/lib/migration/content";
import { isTrack } from "@/lib/migration/track";
import type { Resource, ResourceAudience } from "@/lib/migration/types";
import { cn } from "@/lib/utils";
import { expandAbbreviations } from "@/lib/migration/terminology";

export const Route = createFileRoute("/$track/resources")({
  head: () => ({
    meta: [
      { title: "Resources | Authorize.net to Visa Acceptance" },
      {
        name: "description",
        content:
          "Merchant and partner resources for moving from Authorize.net to Visa Acceptance: live docs links and items still to be determined.",
      },
      { property: "og:title", content: "Move resources" },
      {
        property: "og:description",
        content:
          "Merchant and partner resources for moving from Authorize.net to Visa Acceptance, split into live links and items still to be determined.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Resources,
});

const sections: { id: Exclude<ResourceAudience, "both">; title: string; desc: string }[] = [
  {
    id: "merchant",
    title: "Merchant",
    desc: "For a single business moving its own payments: portal operations, hosted options and its own keys.",
  },
  {
    id: "acquirer",
    title: "Acquiring Partner",
    desc: "For ISOs, resellers and acquirers adding and managing many merchants: partner portal, boarding and portfolio reporting.",
  },
  {
    id: "integrator",
    title: "Technology Integrator Partner",
    desc: "For ISVs, platforms and carts building payments into their software: credentials, REST APIs, plugins and partner programs.",
  },
];

function Resources() {
  const { track: raw } = Route.useParams();
  const track = isTrack(raw) ? raw : "merchant";
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-semibold">Resources</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Resources for your path. A <span className="font-medium text-foreground">Live</span> item opens the official
        documentation in a new tab; a <span className="font-medium text-foreground">to be determined</span> item has no link because the
        location is not confirmed yet.
      </p>

      {sections.filter((section) => section.id === track).map((section) => {
        const items = resourcesFor(section.id);
        const liveCount = items.filter((r) => r.url).length;
        return (
          <section key={section.id} className="mt-10">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-2">
              <h2 className="text-xl font-semibold">{section.title}</h2>
              <p className="text-xs text-muted-foreground">
                {liveCount} live · {items.length - liveCount} to be determined
              </p>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{expandAbbreviations(section.desc)}</p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {items.map((resource) => (
                <ResourceCard key={resource.title} resource={resource} />
              ))}
            </ul>
          </section>
        );
      })}
      <p className="text-sm text-muted-foreground">See what still needs confirmation on the <Link to="/review" className="text-primary hover:underline">content review status</Link> page, or look up terms in the <Link to="/$track/glossary" params={{ track }} className="text-primary hover:underline">glossary</Link>.</p>
    </main>
  );
}

function ResourceCard({ resource }: { resource: Resource }) {
  const live = Boolean(resource.url);
  return (
    <li className={cn("rounded-lg border p-4", live ? "border-border bg-card" : "border-dashed border-muted-foreground/35")}>
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-medium leading-snug">
          {live ? (
            <a
              href={resource.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-start gap-1.5 text-primary hover:underline"
            >
              {resource.title}
              <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          ) : (
            resource.title
          )}
        </h3>
        <span
          className={cn(
            "shrink-0 rounded-full border px-2 py-0.5 text-xs",
            live
              ? "border-accent/50 bg-accent/20 text-accent-foreground"
              : "border-dashed border-muted-foreground/40 text-muted-foreground",
          )}
        >
          {live ? "Live" : "To be determined"}
        </span>
      </div>
      <p className="mt-1.5 text-sm text-muted-foreground">{resource.desc}</p>
    </li>
  );
}
