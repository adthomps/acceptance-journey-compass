// Assistant contract. The skeleton ships a local keyword retriever; a real
// model-backed provider (server-side) implements the same interface later.
import { guides, mappings } from "@/lib/migration/content";

export interface AssistantSource { label: string; to: string }
export interface AssistantAnswer { text: string; sources: AssistantSource[]; provider: string }
export interface AssistantProvider { name: string; ask(question: string): Promise<AssistantAnswer> }

const areaLink: Record<string, string> = { portal: "/portal", portfolio: "/portfolio", hosted: "/hosted", api: "/api" };

/** Pure retrieval over the guide content; exported for tests. */
export function searchContent(question: string, limit = 3) {
  const terms = question.toLowerCase().split(/\W+/).filter((t) => t.length > 2);
  const score = (s: string) => terms.reduce((n, t) => n + (s.toLowerCase().includes(t) ? 1 : 0), 0);
  return mappings
    .map((m) => ({ m, s: score(`${m.authnet} ${m.vas} ${m.notes}`) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.m);
}

export const localProvider: AssistantProvider = {
  name: "Local content search (placeholder)",
  async ask(question) {
    const hits = searchContent(question);
    if (!hits.length) {
      return { provider: this.name, sources: [], text: "No matching guidance found. Try naming a feature, such as \"recurring billing\" or \"webhooks\"." };
    }
    return {
      provider: this.name,
      text: hits.map((m) => `${m.authnet} → ${m.vas}: ${m.notes}`).join("\n\n"),
      sources: hits.map((m) => ({ label: guides[m.area]?.title ?? m.area, to: areaLink[m.area] ?? "/compare" })),
    };
  },
};
