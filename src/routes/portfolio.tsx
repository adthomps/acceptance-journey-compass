import { createFileRoute } from "@tanstack/react-router";
import { AreaGuidePage } from "@/components/migration/AreaGuidePage";
import { guides } from "@/lib/migration/content";

export const Route = createFileRoute("/portfolio")({
  head: () => ({
    meta: [
      { title: "Partner & portfolio management | Authorize.net to Visa Acceptance" },
      { name: "description", content: "Board and manage merchant portfolios on Visa Acceptance Solutions." },
      { property: "og:title", content: "Partner & portfolio management | Authorize.net to Visa Acceptance" },
      { property: "og:description", content: "Board and manage merchant portfolios on Visa Acceptance Solutions." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const guide = guides["portfolio"];
  if (!guide) return null;
  return <AreaGuidePage guide={guide} />;
}
