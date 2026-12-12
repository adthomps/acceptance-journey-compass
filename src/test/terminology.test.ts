import { describe, expect, it } from "vitest";
import { createAbbreviationExpander, expandAbbreviations, expandGuides } from "@/lib/migration/terminology";
import { guideById } from "@/lib/migration/howto";
import type { HowToGuide } from "@/lib/migration/types";

describe("abbreviation expansion", () => {
  it("spells out the first use and leaves later uses concise", () => {
    const expand = createAbbreviationExpander();
    expect(expand("Use the API, then check the API response.")).toBe("Use the Application Programming Interface (API), then check the API response.");
  });

  it("is idempotent and preserves the official SMB product name", () => {
    const text = expandAbbreviations("Visa Acceptance for SMB Portal REST API");
    expect(text).toBe("Visa Acceptance for SMB Portal Representational State Transfer (REST) Application Programming Interface (API)");
    expect(expandAbbreviations(text)).toBe(text);
  });

  it("expands explanatory guide text without changing snippets or URLs", () => {
    const guide: HowToGuide = {
      id: "example", track: "merchant", kind: "api", area: "api", title: "API setup", summary: "Use REST.", minutes: 5,
      prerequisites: [], steps: [{ id: "one", title: "Call the API", body: "Use JSON.", snippet: "POST /v1/API?format=JSON" }], verify: [], related: [],
      primaryAction: { label: "API reference", url: "https://example.com/API/JSON" },
    };
    const [expanded] = expandGuides([guide]);
    expect(expanded?.title).toContain("Application Programming Interface (API)");
    expect(expanded?.steps[0]?.body).toContain("JavaScript Object Notation (JSON)");
    expect(expanded?.steps[0]?.snippet).toBe("POST /v1/API?format=JSON");
    expect(expanded?.primaryAction?.url).toBe("https://example.com/API/JSON");
  });

  it("spells out the acquiring guide's PICS, merchant ID and P12 terms", () => {
    const guide = guideById("acquirer", "acq-solutions");
    const text = [guide?.title, guide?.summary, guide?.risk, ...(guide?.prerequisites ?? []), ...(guide?.steps.flatMap((step) => [step.title, step.body]) ?? [])].join(" ");
    expect(text).toContain("Partner Integration Configuration Service (PICS)");
    expect(text).toContain("merchant identifier (MID)");
    expect(text).toContain("Public-Key Cryptography Standards #12 (P12)");
    expect(guide?.steps.some((step) => step.snippet?.includes("/pics/v1/tenants-configurations"))).toBe(true);
  });
});
