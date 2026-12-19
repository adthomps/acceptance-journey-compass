import { beforeEach, describe, expect, it } from "vitest";
import { setupFromAnswers } from "@/lib/ai-plan/prefill";
import { buildBlueprint } from "@/lib/export";
import { parseBlueprint } from "@/lib/export/import";
import { acquirerRolloutMappings, acquirerRolloutPhases } from "@/lib/migration/acquirer-rollout";
import { glossaryFor } from "@/lib/migration/glossary";
import { guideById, guidesFor } from "@/lib/migration/howto";
import { searchTrack } from "@/lib/migration/search";
import { segmentInOtherTrack } from "@/lib/migration/track";
import { resetProgress, setStepDone, startedGuides } from "@/lib/plans/progress";

describe("acquirer rollout plan", () => {
  it("maps every acquirer guide once to a real phase with risk and next step", () => {
    const ids = acquirerRolloutMappings.map((m) => m.guideId).sort();
    expect(ids).toEqual(guidesFor("acquirer").map((g) => g.id).sort());
    for (const m of acquirerRolloutMappings) {
      expect(guideById("acquirer", m.guideId)).toBeDefined();
      expect(acquirerRolloutPhases.some((p) => p.id === m.phase)).toBe(true);
      expect(m.risk && m.mitigation && m.nextStep).toBeTruthy();
    }
  });
  it("only offers the rollout page to partner tracks when switching", () => {
    expect(segmentInOtherTrack("/integrator/rollout", "acquirer")).toBe("rollout");
    expect(segmentInOtherTrack("/acquirer/rollout", "merchant")).toBe("");
  });
});

describe("assessment answers prefill the AI move plan", () => {
  it("carries only the products the assessment named", () => {
    const s = setupFromAnswers("merchant", { usage: "arb,cim,accept-hosted,sim,xml-json,aim,acceptjs", cart: "shopify", arbHow: "portal", cimHow: "api" });
    expect(s.arb).toBe("portal");
    expect(s.cim).toBe("api");
    expect(s.hosted).toEqual(["accept-hosted", "sim"]);
    expect(s.api).toEqual(["xml-json", "aim", "acceptjs"]);
    expect(s.cart).toBe("shopify");
  });
  it("does not invent products from older bundled answers", () => {
    const s = setupFromAnswers("merchant", { usage: "hosted,api,legacy", cards: true });
    expect(s.hosted).toEqual([]);
    expect(s.api).toEqual([]);
    expect(s.cim).toBe("none");
    expect(s.notes).toMatch(/hosted product/);
    expect(s.notes).toMatch(/Accept\.js/);
  });
  it("maps partner answers to partner tasks and ignores a cart for partners", () => {
    expect(setupFromAnswers("acquirer", { boarding: "both", merchants: 40 }).partner).toEqual(["acq-boarding-manual", "acq-boarding-api"]);
    const i = setupFromAnswers("integrator", { credentials: "per-merchant", integration: "plugin", cart: "shopify" });
    expect(i.partner).toEqual(["int-per-merchant-keys", "int-plugin"]);
    expect(i.cart).toBeUndefined();
  });
  it("starts empty with no answers", () => {
    const s = setupFromAnswers("merchant", {});
    expect([s.arb, s.cim, s.portal.length, s.api.length]).toEqual(["none", "none", 0, 0]);
  });
});

describe("blueprint import", () => {
  it("round-trips an exported plan back to its plan link", () => {
    const bp = buildBlueprint({ track: "acquirer", areas: [], answers: { role: "partner", team: "light", usage: ["arb", "boarding"], storedCards: true, merchants: 25, boarding: "api" } });
    const r = parseBlueprint(JSON.stringify(bp));
    expect(r.ok && r.blueprint.track).toBe("acquirer");
    expect(r.ok && r.blueprint.planSearch).toEqual({ team: "light", cards: true, usage: "arb,boarding", merchants: 25, boarding: "api" });
  });
  it("rejects non-JSON and unknown files", () => {
    expect(parseBlueprint("not json").ok).toBe(false);
    expect(parseBlueprint(JSON.stringify({ hello: 1 })).ok).toBe(false);
    expect(parseBlueprint(JSON.stringify({ schemaVersion: 99 })).ok).toBe(false);
  });
});

describe("search and glossary stay in their track", () => {
  it("finds recurring billing for merchants", () => {
    expect(searchTrack("recurring billing", "merchant").length).toBeGreaterThan(0);
  });
  it("never returns another track's guides", () => {
    const merchantIds = new Set(guidesFor("merchant").map((g) => g.id));
    for (const h of searchTrack("solution", "integrator")) if (h.type === "guide") expect(guideById("integrator", h.id)).toBeDefined();
    expect(searchTrack("solution id", "merchant").some((h) => h.type === "guide" && !merchantIds.has(h.id))).toBe(false);
  });
  it("keeps partner-only terms out of the merchant glossary", () => {
    expect(glossaryFor("merchant").some((t) => t.authnet === "Reseller Interface")).toBe(false);
    expect(glossaryFor("acquirer").some((t) => t.authnet === "Reseller Interface")).toBe(true);
  });
});

describe("guide progress", () => {
  beforeEach(() => resetProgress());
  it("lists touched guides per track, latest first", () => {
    setStepDone("merchant", "a", "s1", true);
    setStepDone("merchant", "b", "s1", true);
    setStepDone("merchant", "b", "s1", false);
    setStepDone("acquirer", "c", "s1", true);
    expect(startedGuides("merchant")).toEqual([{ guideId: "b", done: [] }, { guideId: "a", done: ["s1"] }]);
  });
});
