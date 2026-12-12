// Assistant contract. The skeleton ships a local keyword retriever; a real
// model-backed provider (server-side) implements the same interface later.
import { guides, mappingsFor } from "@/lib/migration/content";
import { guidesFor } from "@/lib/migration/howto";
import type { Track } from "@/lib/migration/track";

export interface AssistantSource { label: string; area: string; guideId?: string }
export interface AssistantAnswer { text: string; sources: AssistantSource[]; provider: string }
export interface AssistantProvider { name: string; ask(question: string, track: Track): Promise<AssistantAnswer> }

/** Pure retrieval over the guide content; exported for tests. */
export function searchContent(question: string, track: Track, limit = 3) {
  const terms = question.toLowerCase().split(/\W+/).filter((t) => t.length > 2);
  const score = (s: string) => terms.reduce((n, t) => n + (s.toLowerCase().includes(t) ? 1 : 0), 0);
  return mappingsFor(track)
    .map((m) => ({ m, s: score(`${m.authnet} ${m.vas} ${m.notes}`) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.m);
}

/** Step-by-step guides in the track that match the question. */
export function searchGuides(question: string, track: Track, limit = 2) {
  const terms = question.toLowerCase().split(/\W+/).filter((t) => t.length > 2);
  const score = (s: string) => terms.reduce((n, t) => n + (s.toLowerCase().includes(t) ? 1 : 0), 0);
  return guidesFor(track)
    .map((g) => ({ g, s: score(`${g.title} ${g.summary} ${g.steps.map((x) => `${x.title} ${x.body}`).join(" ")}`), titleScore: score(g.title) }))
    .filter((x) => x.s > 1)
    .sort((a, b) => b.s - a.s || b.titleScore - a.titleScore)
    .slice(0, limit)
    .map((x) => x.g);
}

export const localProvider: AssistantProvider = {
  name: "Local content search (placeholder)",
  async ask(question, track) {
    const hits = searchContent(question, track);
    const how = searchGuides(question, track);
    if (!hits.length && !how.length) {
      return { provider: this.name, sources: [], text: "No matching guidance found. Try naming a feature, such as \"recurring billing\" or \"webhooks\"." };
    }
    return {
      provider: this.name,
      text: hits.length ? hits.map((m) => `${m.authnet} → ${m.vas}: ${m.notes}`).join("\n\n") : "These step-by-step guides cover it:",
      sources: [...how.map((g) => ({ label: `Guide: ${g.title}`, area: g.area, guideId: g.id })), ...new Map(hits.map((m) => [m.area, { label: guides[m.area]?.title ?? m.area, area: m.area }])).values()],
    };
  },
};
