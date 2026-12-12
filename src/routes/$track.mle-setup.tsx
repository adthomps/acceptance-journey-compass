import { createFileRoute, redirect } from "@tanstack/react-router";

/** Menu shortcut to the message-level encryption guide in the visitor's own track. */
export const Route = createFileRoute("/$track/mle-setup")({
  beforeLoad: ({ params }) => { throw redirect({ to: "/$track/guides/$guideId", params: { track: params.track, guideId: "mle-setup" } }); },
});
