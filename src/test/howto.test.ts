import { describe, expect, it } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "@/routeTree.gen";
import { guideById, guidesFor, howToGuides } from "@/lib/migration/howto";
import { buildBlueprint, buildHtmlGuide, buildPrompt } from "@/lib/export";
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
    expect(buildBlueprint(input).schemaVersion).toBe(4);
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

describe("SMB portal sandbox and production account setup", () => {
  const guide = guideById("merchant", "portal-setup")!;
  it("opens the real production and sandbox portals", () => {
    expect(guide.primaryAction?.url).toBe("https://businesscenter.visaacceptance.com/ebc2/");
    expect(guide.secondaryAction?.url).toBe("https://businesscentertest.visaacceptance.com/ebc2/");
    expect(guide.steps.find((s) => s.id === "s2")?.action?.url).toBe("https://businesscenter.visaacceptance.com/ebc2/");
  });
  it("warns that production payments are real and test cards belong in the sandbox", () => {
    expect(guide.risk).toContain("Production payments move real money");
    expect(guide.steps.find((s) => s.id === "s9")?.body).toContain("Never use published sandbox card numbers in production");
  });
  it("uses secure external links and retains them in prompt and HTML exports", () => {
    const links = [...guide.steps.flatMap((s) => s.action ? [s.action] : []), ...(guide.sources ?? [])];
    expect(links.length).toBeGreaterThan(5);
    expect(links.every((link) => link.url.startsWith("https://"))).toBe(true);
    const input = { track: "merchant" as const, areas: [guide.area], howto: guide };
    const prompt = buildPrompt(input, "operations");
    expect(prompt).toContain(guide.primaryAction!.url);
    expect(prompt).toContain(guide.secondaryAction!.url);
    const html = buildHtmlGuide(input, guide.title);
    expect(html).toContain("Official sources");
    expect(html).toContain(guide.secondaryAction!.url);
  });
});

import { mappings } from "@/lib/migration/content";
describe("comparison rows link to guides", () => {
  it("every row's guide exists in the row's own track", () => {
    for (const m of mappings) if (m.guideId) expect(guideById(m.audience, m.guideId), `${m.id} → ${m.guideId}`).toBeDefined();
  });
  it("covers the whole Accept Suite as hosted rows, each with its own merchant guide", () => {
    for (const [id, guideId] of [["accept-hosted", "unified-checkout"], ["accept-ui", "accept-ui"], ["acceptjs", "accept-js"], ["accept-customer", "accept-customer"]] as const) {
      const row = mappings.find((m) => m.id === id);
      expect(row?.area, id).toBe("hosted");
      expect(row?.guideId, id).toBe(guideId);
      expect(guideById("merchant", guideId), guideId).toBeDefined();
    }
  });
  it("SIM, DPM, Accept Hosted and portal rows have guides", () => {
    for (const id of ["sim", "dpm", "accept-hosted", "vt", "search", "reports", "users", "fraud"]) expect(mappings.find((m) => m.id === id)?.guideId, id).toBeTruthy();
  });
});
