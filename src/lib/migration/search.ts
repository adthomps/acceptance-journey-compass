import { mappingsFor, resourcesFor } from "./content";
import { glossaryFor } from "./glossary";
import { guidesFor } from "./howto";
import type { Track } from "./track";

export type SearchHit =
  | { type: "guide"; id: string; title: string; text: string }
  | { type: "mapping"; id: string; title: string; text: string; area: string; guideId?: string | undefined }
  | { type: "glossary"; id: string; title: string; text: string }
  | { type: "resource"; id: string; title: string; text: string; url?: string | undefined };

/** Search everything in one track. Every term must appear; titles rank higher. Pure, so it is unit tested. */
export function searchTrack(query: string, track: Track): SearchHit[] {
  const terms = query.toLowerCase().split(/\W+/).filter((t) => t.length > 1);
  if (!terms.length) return [];
  const rank = (title: string, body: string) => {
    const t = title.toLowerCase(), b = body.toLowerCase();
    if (!terms.every((x) => t.includes(x) || b.includes(x))) return 0;
    return terms.reduce((n, x) => n + (t.includes(x) ? 3 : 1), 0);
  };
  const hits: { hit: SearchHit; s: number }[] = [];
  for (const g of guidesFor(track)) hits.push({ s: rank(g.title, `${g.summary} ${g.steps.map((x) => `${x.title} ${x.body}`).join(" ")}`), hit: { type: "guide", id: g.id, title: g.title, text: g.summary } });
  for (const m of mappingsFor(track)) hits.push({ s: rank(`${m.authnet} ${m.vas}`, m.notes), hit: { type: "mapping", id: m.id, title: `${m.authnet} → ${m.vas}`, text: m.notes, area: m.area, guideId: m.guideId } });
  for (const t of glossaryFor(track)) hits.push({ s: rank(`${t.authnet} ${t.vas}`, t.meaning), hit: { type: "glossary", id: t.authnet, title: `${t.authnet} → ${t.vas}`, text: t.meaning } });
  for (const r of resourcesFor(track)) hits.push({ s: rank(r.title, r.desc), hit: { type: "resource", id: r.title, title: r.title, text: r.desc, url: r.url } });
  return hits.filter((h) => h.s > 0).sort((a, b) => b.s - a.s).map((h) => h.hit);
}
