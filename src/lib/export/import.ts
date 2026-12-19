import { z } from "zod";
import { isTrack, type Track } from "@/lib/migration/track";

// Reads a JSON blueprint exported by this app back in. Only the parts needed to
// reopen a plan are kept; anything else in the file is ignored.
const answersSchema = z.object({
  team: z.string().optional(), usage: z.array(z.string()).optional(), storedCards: z.boolean().optional(),
  merchants: z.number().optional(), boarding: z.string().optional(), integration: z.string().optional(),
  credentials: z.string().optional(), cart: z.string().optional(),
  arbHow: z.string().optional(), cimHow: z.string().optional(),
}).nullable().optional();

const blueprintSchema = z.object({
  schemaVersion: z.number().int().min(1).max(4),
  track: z.string().optional(),
  answers: answersSchema,
  howto: z.object({ id: z.string(), title: z.string() }).nullable().optional(),
  aiPlan: z.object({
    plan: z.object({
      summary: z.string(),
      steps: z.array(z.object({ priority: z.number(), title: z.string(), why: z.string(), guideId: z.string().optional() })),
      nextSteps: z.array(z.string()),
    }),
  }).nullable().optional(),
});

export interface ImportedBlueprint {
  track: Track;
  /** /plan search params, when the file holds assessment answers. */
  planSearch?: Record<string, string | number | boolean>;
  guide?: { id: string; title: string };
  aiPlan?: { summary: string; steps: { priority: number; title: string; why: string; guideId?: string | undefined }[]; nextSteps: string[] };
}

export type ImportResult = { ok: true; blueprint: ImportedBlueprint } | { ok: false; error: string };

/** Pure: parse blueprint text. Older files without a track count as merchant. */
export function parseBlueprint(text: string): ImportResult {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return { ok: false, error: "This file isn't valid JSON. Choose a blueprint exported from this app." }; }
  const r = blueprintSchema.safeParse(raw);
  if (!r.success) return { ok: false, error: "This doesn't look like a blueprint from this app, or it's from a newer version." };
  const d = r.data;
  const track: Track = isTrack(d.track) ? d.track : "merchant";
  const out: ImportedBlueprint = { track };
  if (d.answers?.team) {
    const a = d.answers;
    const s: Record<string, string | number | boolean> = { team: a.team ?? "none", cards: a.storedCards ?? false };
    if (a.usage?.length) s["usage"] = a.usage.join(",");
    if (a.merchants) s["merchants"] = a.merchants;
    if (a.boarding) s["boarding"] = a.boarding;
    if (a.integration) s["integration"] = a.integration;
    if (a.credentials) s["credentials"] = a.credentials;
    if (a.cart) s["cart"] = a.cart;
    if (a.arbHow) s["arbHow"] = a.arbHow;
    if (a.cimHow) s["cimHow"] = a.cimHow;
    out.planSearch = s;
  }
  if (d.howto) out.guide = { id: d.howto.id, title: d.howto.title };
  if (d.aiPlan) out.aiPlan = d.aiPlan.plan;
  return { ok: true, blueprint: out };
}
