import { createFileRoute, redirect } from "@tanstack/react-router";

// Old single-track address: kept as a permanent redirect.
export const Route = createFileRoute("/portfolio")({
  beforeLoad: () => { throw redirect({ to: "/$track/$area", params: { track: "acquirer", area: "portfolio" }, statusCode: 301 }); },
});
