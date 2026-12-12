import { describe, expect, it } from "vitest";
import { portalWalkthrough } from "@/lib/migration/portal-walkthrough";
import { sideBySideTasks } from "@/lib/migration/side-by-side";
import { buildHtmlGuide } from "@/lib/export";
import { tracks } from "@/lib/migration/track";

describe("SMB task walkthroughs", () => {
  it("opens every side-by-side task in each audience without inventing portal URLs", () => {
    for (const track of tracks) for (const task of sideBySideTasks) {
      const page = portalWalkthrough(task.id, track);
      expect(page?.menuPath).toBe(task.vas.path);
      expect(page?.guide.track).toBe(track);
      expect(page?.guide.primaryAction?.url).toBe("https://businesscentertest.visaacceptance.com/ebc2/");
      expect(page?.guide.secondaryAction?.url).toBe("https://businesscenter.visaacceptance.com/ebc2/");
      expect(page?.guide.sources?.[0]?.url).toBe(task.vas.source.url);
      expect(page?.guide.steps.length).toBeGreaterThanOrEqual(4);
    }
  });
  it("rejects unknown tasks", () => { expect(portalWalkthrough("not-a-task", "merchant")).toBeUndefined(); });
  it("exports the same task steps and official help source", () => {
    const page = portalWalkthrough("find-transaction", "merchant");
    if (!page) throw new Error("Missing transaction walkthrough");
    const html = buildHtmlGuide({ track: "merchant", areas: ["portal"], howto: page.guide }, page.guide.title);
    expect(html).toContain("Search and narrow the results");
    expect(html).toContain("transactions-payments-vassmb");
  });
});
