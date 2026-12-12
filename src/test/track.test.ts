import { describe, expect, it } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "@/routeTree.gen";
import { mappingsFor } from "@/lib/migration/content";
import { recommendForTrack } from "@/lib/migration/recommend";
import { areaSegment, navigationForTrack, segmentInOtherTrack, trackNav, tracks } from "@/lib/migration/track";

describe("track switching", () => {
  it("keeps shared pages when switching", () => {
    expect(segmentInOtherTrack("/merchant/compare", "acquirer")).toBe("compare");
  });
  it("sends track-only pages to the other track's home", () => {
    expect(segmentInOtherTrack("/merchant/portal", "acquirer")).toBe("");
    expect(segmentInOtherTrack("/acquirer/portfolio", "merchant")).toBe("");
  });
  it("sends a plan to the other track's assessment", () => {
    expect(segmentInOtherTrack("/acquirer/plan", "merchant")).toBe("assess");
  });
  it("links partner merchant areas to Your merchants", () => {
    expect(areaSegment("acquirer", "api")).toBe("merchants");
    expect(areaSegment("merchant", "api")).toBe("api");
  });
});

describe("content per track", () => {
  it("never shows partner rows to merchants", () => {
    expect(mappingsFor("merchant").some((m) => m.audience === "acquirer")).toBe(false);
  });
  it("shows partners their own rows first, plus merchant rows", () => {
    const rows = mappingsFor("acquirer");
    expect(rows[0]?.audience).toBe("acquirer");
    expect(rows.some((m) => m.audience === "merchant")).toBe(true);
  });
});

describe("plans per track", () => {
  it("merchant plans never include the portfolio area", () => {
    const r = recommendForTrack("merchant", { usage: ["boarding"], team: "full", storedCards: false });
    expect(r.areas.map((a) => a.id)).not.toContain("portfolio");
  });
  it("partner plans add waves and flag manual boarding", () => {
    const r = recommendForTrack("acquirer", { usage: [], team: "full", merchants: 600, boarding: "manual", storedCards: false });
    expect(r.phases.join(" ")).toMatch(/waves of about 50/);
    expect(r.risks.join(" ")).toMatch(/Manual boarding/);
  });
});

describe("track navigation", () => {
  it("keeps every destination exactly once across visible links and the More menu", () => {
    for (const track of tracks) {
      for (const layout of ["desktop", "mobile"] as const) {
        const { primary, overflow } = navigationForTrack(track, layout);
        expect([...primary, ...overflow].map((item) => item.seg).sort()).toEqual(trackNav[track].map((item) => item.seg).sort());
      }
    }
  });

  it("shows only the key destinations on small screens", () => {
    for (const track of tracks) {
      expect(navigationForTrack(track, "mobile").primary.map((item) => item.seg)).toEqual(["my-move", "guides", "search"]);
    }
  });
});

describe("track routes", () => {
  const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
  it("matches track pages", () => {
    expect(router.matchRoutes("/merchant/plan").at(-1)?.routeId).toBe("/$track/plan");
    expect(router.matchRoutes("/acquirer/portfolio").at(-1)?.routeId).toBe("/$track/$area");
  });
});

describe("tech integrator track", () => {
  it("shows integrator rows first and never acquirer rows", () => {
    const rows = mappingsFor("integrator");
    expect(rows[0]?.audience).toBe("integrator");
    expect(rows.some((m) => m.audience === "acquirer")).toBe(false);
    expect(mappingsFor("acquirer").some((m) => m.audience === "integrator")).toBe(false);
  });
  it("plans add platform integration, a pilot and a rollout", () => {
    const r = recommendForTrack("integrator", { usage: ["api"], team: "full", merchants: 300, storedCards: false, integration: "plugin", credentials: "per-merchant" });
    expect(r.areas[0]).toEqual({ id: "integration", effort: "High" });
    expect(r.phases.join(" ")).toMatch(/Rollout: .*waves of about 25/);
    expect(r.risks.join(" ")).toMatch(/Per-merchant keys/);
    expect(r.areas.map((a) => a.id)).not.toContain("portfolio");
  });
  it("switching from a partner area keeps Your merchants", () => {
    expect(segmentInOtherTrack("/acquirer/merchants", "integrator")).toBe("merchants");
    expect(segmentInOtherTrack("/integrator/integration", "acquirer")).toBe("");
  });
});
