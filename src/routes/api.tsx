import { createFileRoute } from "@tanstack/react-router";
import { AreaGuidePage } from "@/components/migration/AreaGuidePage";
import { guides } from "@/lib/migration/content";

export const Route = createFileRoute("/api")({
  head: () => ({
    meta: [
      { title: "APIs & webhooks | Authorize.net to Visa Acceptance" },
      { name: "description", content: "Move from the Authorize.net API to the Visa Acceptance REST API and webhooks." },
      { property: "og:title", content: "APIs & webhooks | Authorize.net to Visa Acceptance" },
      { property: "og:description", content: "Move from the Authorize.net API to the Visa Acceptance REST API and webhooks." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const guide = guides["api"];
  if (!guide) return null;
  return <AreaGuidePage guide={guide} />;
}
