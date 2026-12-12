import { useSyncExternalStore } from "react";
import type { RunbookStepState } from "@/lib/migration/runbooks";
import type { Track } from "@/lib/migration/track";

// Per-visit guide progress shared across pages. Kept in memory only (no account,
// no browser storage), so ticks survive moving between pages but not a reload.
type Key = `${Track}:${string}`;
const progress = new Map<Key, Record<string, boolean>>();
const notNeeded = new Map<Key, Record<string, boolean>>();
const checks = new Map<Key, Record<string, boolean>>();
const order: Key[] = [];
const listeners = new Set<() => void>();
let version = 0;

const emit = () => { version++; listeners.forEach((listener) => listener()); };
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

function touch(key: Key) {
  const index = order.indexOf(key);
  if (index >= 0) order.splice(index, 1);
  order.unshift(key);
}

export function setStepDone(track: Track, guideId: string, stepId: string, done: boolean) {
  const key: Key = `${track}:${guideId}`;
  progress.set(key, { ...(progress.get(key) ?? {}), [stepId]: done });
  if (done && notNeeded.get(key)?.[stepId]) {
    const next = { ...(notNeeded.get(key) ?? {}) };
    delete next[stepId];
    notNeeded.set(key, next);
  }
  touch(key);
  emit();
}

export function setStepNotNeeded(track: Track, guideId: string, stepId: string, skipped: boolean) {
  const key: Key = `${track}:${guideId}`;
  const next = { ...(notNeeded.get(key) ?? {}) };
  if (skipped) next[stepId] = true;
  else delete next[stepId];
  notNeeded.set(key, next);
  if (skipped) progress.set(key, { ...(progress.get(key) ?? {}), [stepId]: false });
  touch(key);
  emit();
}

export function setRunbookCheckDone(track: Track, guideId: string, checkId: string, done: boolean) {
  const key: Key = `${track}:${guideId}`;
  checks.set(key, { ...(checks.get(key) ?? {}), [checkId]: done });
  touch(key);
  emit();
}

export function stepsDone(track: Track, guideId: string): Record<string, boolean> {
  return progress.get(`${track}:${guideId}`) ?? {};
}

export function stepStates(track: Track, guideId: string): Record<string, RunbookStepState | undefined> {
  const key: Key = `${track}:${guideId}`;
  const states: Record<string, RunbookStepState | undefined> = {};
  for (const [stepId, done] of Object.entries(progress.get(key) ?? {})) if (done) states[stepId] = "done";
  for (const [stepId, skipped] of Object.entries(notNeeded.get(key) ?? {})) if (skipped) states[stepId] = "not-needed";
  return states;
}

export function runbookChecks(track: Track, guideId: string): Record<string, boolean> {
  return checks.get(`${track}:${guideId}`) ?? {};
}

/** Guides touched this visit in this track, most recent first. */
export function startedGuides(track: Track): { guideId: string; done: string[] }[] {
  return order
    .filter((key) => key.startsWith(`${track}:`))
    .map((key) => ({ guideId: key.slice(track.length + 1), done: Object.entries(progress.get(key) ?? {}).filter(([, value]) => value).map(([stepId]) => stepId) }));
}

export function resetGuideProgress(track: Track, guideId: string) {
  const key: Key = `${track}:${guideId}`;
  progress.delete(key);
  notNeeded.delete(key);
  checks.delete(key);
  const index = order.indexOf(key);
  if (index >= 0) order.splice(index, 1);
  emit();
}

export function resetProgress() {
  progress.clear();
  notNeeded.clear();
  checks.clear();
  order.length = 0;
  emit();
}

/** Re-renders when any progress changes; the server always renders "no progress". */
export function useProgressVersion(): number {
  return useSyncExternalStore(subscribe, () => version, () => 0);
}
