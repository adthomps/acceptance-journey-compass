import { useParams } from "@tanstack/react-router";
import { isTrack, type Track } from "@/lib/migration/track";

/** Current track from the URL; layout route guarantees it is valid under /$track. */
export function useTrack(): Track | null {
  const { track } = useParams({ strict: false });
  return isTrack(track) ? track : null;
}
