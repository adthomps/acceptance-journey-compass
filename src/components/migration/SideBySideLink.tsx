import { Link } from "@tanstack/react-router";
import { sideBySideForMapping } from "@/lib/migration/side-by-side";
import type { Track } from "@/lib/migration/track";

/** "See side by side" link from a comparison row to its matching portal walkthrough. */
export function SideBySideLink({ mappingId, track }: { mappingId: string; track: Track }) {
  const task = sideBySideForMapping(mappingId);
  if (!task) return null;
  return (
    <Link to="/$track/side-by-side" params={{ track }} hash={task.id} className="mt-1 block text-sm text-primary underline-offset-4 hover:underline">
      See side by side: {task.title}
    </Link>
  );
}
