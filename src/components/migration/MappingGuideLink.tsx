import { Link } from "@tanstack/react-router";
import { guideById } from "@/lib/migration/howto";
import type { Mapping } from "@/lib/migration/types";
import type { Track } from "@/lib/migration/track";

/** Link from a comparison row to its step-by-step guide, only when the guide belongs to the viewer's track. */
export function MappingGuideLink({ mapping, track }: { mapping: Mapping; track: Track }) {
  const g = mapping.guideId ? guideById(track, mapping.guideId) : undefined;
  if (!g) return null;
  return (
    <Link to="/$track/guides/$guideId" params={{ track, guideId: g.id }} className="mt-1 inline-block text-sm text-primary underline-offset-4 hover:underline">
      Step-by-step guide: {g.title}
    </Link>
  );
}
