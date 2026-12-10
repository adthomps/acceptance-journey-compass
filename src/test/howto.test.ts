import { describe, expect, it } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "@/routeTree.gen";
import { guideById, guidesFor, howToGuides } from "@/lib/migration/howto";
import { buildBlueprint, buildPrompt } from "@/lib/export";
import { searchGuides } from "@/lib/assistant/provider";
import { segmentInOtherTrack } from "@/lib/migration/track";

describe("step-by-step guides", () => {
  it("never returns another track's guides", () => {
    expect(guidesFor("merchant").every((g) => g.track === "merchant")).toBe(true);
    expect(guidesFor("acquirer").every((g) => g.track === "acquirer")).toBe(true);
    expect(guideById("merchant", "boarding")).toBeUndefined();
  });
  it("every guide has steps, a verify list and related guides in its own track", () => {
    for (const g of howToGuides) {
      expect(g.steps.length).toBeGreaterThan(0);
      expect(g.verify.length).toBeGreaterThan(0);
      for (const r of g.related) expect(guideById(g.track, r)).toBeDefined();
    }
  });
  it("filters by kind", () => {
    expect(guidesFor("merchant", "lowcode").every((g) => g.kind === "lowcode")).toBe(true);
  });
  it("exports include the guide steps", () => {
    const g = guideById("merchant", "pay-by-link")!;
    const input = { track: "merchant" as const, areas: [g.area], howto: g };
    expect(buildPrompt(input, "operations")).toContain(g.steps[0]!.title);
    expect(buildBlueprint(input).schemaVersion).toBe(3);
  });
  it("assistant finds guides in the current track only", () => {
    expect(searchGuides("board a merchant with the boarding api", "acquirer")[0]?.id).toBe("boarding");
    expect(searchGuides("board a merchant with the boarding api", "merchant").some((g) => g.track === "acquirer")).toBe(false);
  });
  it("keeps Guides when switching track", () => {
    expect(segmentInOtherTrack("/merchant/guides/pay-by-link", "acquirer")).toBe("guides");
  });
  it("matches guide routes", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/merchant/guides/pay-by-link").at(-1)?.routeId).toBe("/$track/guides/$guideId");
    expect(router.matchRoutes("/acquirer/guides").at(-1)?.routeId).toBe("/$track/guides/");
  });
});
