import { createFileRoute } from "@tanstack/react-router";
import { AreaGuidePage } from "@/components/migration/AreaGuidePage";
import { guides } from "@/lib/migration/content";

export const Route = createFileRoute("/hosted")({
  head: () => ({
    meta: [
      { title: "Hosted solutions | Authorize.net to Visa Acceptance" },
      { name: "description", content: "Move to Unified Checkout, Pay by Link and Invoicing." },
      { property: "og:title", content: "Hosted solutions | Authorize.net to Visa Acceptance" },
      { property: "og:description", content: "Move to Unified Checkout, Pay by Link and Invoicing." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const guide = guides["hosted"];
  if (!guide) return null;
  return <AreaGuidePage guide={guide} />;
}
