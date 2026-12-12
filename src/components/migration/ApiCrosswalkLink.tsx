import { Link } from "@tanstack/react-router";
import { crosswalkForMapping } from "@/lib/migration/api-crosswalk";
import type { Track } from "@/lib/migration/track";

export function ApiCrosswalkLink({ mappingId, track }: { mappingId: string; track: Track }) {
  const task = crosswalkForMapping(mappingId);
  if (!task) return null;
  return <Link to="/$track/api-crosswalk" params={{ track }} hash={task.id} className="mt-1 block text-sm text-primary underline-offset-4 hover:underline">See request and response crosswalk: {task.title}</Link>;
}
