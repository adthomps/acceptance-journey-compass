import { describe, expect, it } from "vitest";
import { smbHelp } from "@/lib/migration/smb-help";
import { howToGuides } from "@/lib/migration/howto";
import { sideBySideTasks } from "@/lib/migration/side-by-side";
import { resources } from "@/lib/migration/content";

const allUrls = () => [
  ...howToGuides.flatMap((g) => (g.sources ?? []).map((s) => s.url)),
  ...sideBySideTasks.map((t) => t.vas.source.url),
  ...resources.flatMap((r) => (r.url ? [r.url] : [])),
];

describe("SMB help links", () => {
  it("never uses the old customers get-started page", () => {
    expect(allUrls().some((u) => u.includes("get-started-customers-vassmb"))).toBe(false);
  });
  it("links each chosen topic page somewhere in the app", () => {
    const urls = allUrls().map((u) => u.split("#")[0]);
    for (const url of Object.values(smbHelp)) expect(urls).toContain(url);
  });
  it("points the subscription, invoice and saved customer walkthroughs at their topic pages", () => {
    const byId = Object.fromEntries(sideBySideTasks.map((t) => [t.id, t.vas.source.url.split("#")[0]]));
    expect(byId["subscription"]).toBe(smbHelp.subscriptions);
    expect(byId["invoice"]).toBe(smbHelp.invoices);
    expect(byId["saved-customer"]).toBe(smbHelp.customers);
    expect(byId["add-user"]).toBe(smbHelp.userManagement);
  });
});
