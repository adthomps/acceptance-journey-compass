import { createFileRoute } from "@tanstack/react-router";
import { AreaGuidePage } from "@/components/migration/AreaGuidePage";
import { guides } from "@/lib/migration/content";

export const Route = createFileRoute("/portal")({
  head: () => ({
    meta: [
      { title: "Business Center portal | Authorize.net to Visa Acceptance" },
      { name: "description", content: "Map the Authorize.net Merchant Interface to Visa Acceptance Business Center." },
      { property: "og:title", content: "Business Center portal | Authorize.net to Visa Acceptance" },
      { property: "og:description", content: "Map the Authorize.net Merchant Interface to Visa Acceptance Business Center." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const guide = guides["portal"];
  if (!guide) return null;
  return <AreaGuidePage guide={guide} />;
}
