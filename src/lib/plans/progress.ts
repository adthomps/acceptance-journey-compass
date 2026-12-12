import { useSyncExternalStore } from "react";
import type { Track } from "@/lib/migration/track";

// Per-visit guide progress shared across pages. Kept in memory only (no account,
// no browser storage), so ticks survive moving between pages but not a reload.
type Key = `${Track}:${string}`;
const progress = new Map<Key, Record<string, boolean>>();
const order: Key[] = [];
const listeners = new Set<() => void>();
let version = 0;

const emit = () => { version++; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export function setStepDone(track: Track, guideId: string, stepId: string, done: boolean) {
  const key: Key = `${track}:${guideId}`;
  progress.set(key, { ...(progress.get(key) ?? {}), [stepId]: done });
  const i = order.indexOf(key);
  if (i >= 0) order.splice(i, 1);
  order.unshift(key);
  emit();
}

export function stepsDone(track: Track, guideId: string): Record<string, boolean> {
  return progress.get(`${track}:${guideId}`) ?? {};
}

/** Guides touched this visit in this track, most recent first. */
export function startedGuides(track: Track): { guideId: string; done: string[] }[] {
  return order
    .filter((k) => k.startsWith(`${track}:`))
    .map((k) => ({ guideId: k.slice(track.length + 1), done: Object.entries(progress.get(k) ?? {}).filter(([, v]) => v).map(([s]) => s) }));
}

export function resetProgress() { progress.clear(); order.length = 0; emit(); }

/** Re-renders when any progress changes; the server always renders "no progress". */
export function useProgressVersion(): number {
  return useSyncExternalStore(subscribe, () => version, () => 0);
}
