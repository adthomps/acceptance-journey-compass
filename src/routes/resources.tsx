import { createFileRoute, redirect } from "@tanstack/react-router";

// Old single-track address: kept as a permanent redirect.
export const Route = createFileRoute("/resources")({
  beforeLoad: () => { throw redirect({ to: "/", statusCode: 301 }); },
});
