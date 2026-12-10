import { describe, expect, it } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "@/routeTree.gen";
import { mappingsFor } from "@/lib/migration/content";
import { recommendForTrack } from "@/lib/migration/recommend";
import { areaSegment, segmentInOtherTrack } from "@/lib/migration/track";

describe("track switching", () => {
  it("keeps shared pages when switching", () => {
    expect(segmentInOtherTrack("/merchant/compare", "partner")).toBe("compare");
  });
  it("sends track-only pages to the other track's home", () => {
    expect(segmentInOtherTrack("/merchant/portal", "partner")).toBe("");
    expect(segmentInOtherTrack("/partner/portfolio", "merchant")).toBe("");
  });
  it("sends a plan to the other track's assessment", () => {
    expect(segmentInOtherTrack("/partner/plan", "merchant")).toBe("assess");
  });
  it("links partner merchant areas to Your merchants", () => {
    expect(areaSegment("partner", "api")).toBe("merchants");
    expect(areaSegment("merchant", "api")).toBe("api");
  });
});

describe("content per track", () => {
  it("never shows partner rows to merchants", () => {
    expect(mappingsFor("merchant").some((m) => m.audience === "partner")).toBe(false);
  });
  it("shows partners their own rows first, plus merchant rows", () => {
    const rows = mappingsFor("partner");
    expect(rows[0]?.audience).toBe("partner");
    expect(rows.some((m) => m.audience === "merchant")).toBe(true);
  });
});

describe("plans per track", () => {
  it("merchant plans never include the portfolio area", () => {
    const r = recommendForTrack("merchant", { usage: ["boarding"], team: "full", storedCards: false });
    expect(r.areas.map((a) => a.id)).not.toContain("portfolio");
  });
  it("partner plans add waves and flag manual boarding", () => {
    const r = recommendForTrack("partner", { usage: [], team: "full", merchants: 600, boarding: "manual", storedCards: false });
    expect(r.phases.join(" ")).toMatch(/waves of about 50/);
    expect(r.risks.join(" ")).toMatch(/Manual boarding/);
  });
});

describe("track routes", () => {
  const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
  it("matches track pages", () => {
    expect(router.matchRoutes("/merchant/plan").at(-1)?.routeId).toBe("/$track/plan");
    expect(router.matchRoutes("/partner/portfolio").at(-1)?.routeId).toBe("/$track/$area");
  });
});
