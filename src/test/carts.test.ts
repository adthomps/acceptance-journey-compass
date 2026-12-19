import { describe, expect, it } from "vitest";
import { carts } from "@/lib/migration/content";
import { guideById } from "@/lib/migration/howto";
import { recommendForTrack } from "@/lib/migration/recommend";
import { mockPlan } from "@/lib/ai-plan/plan.server";
import { trackNav } from "@/lib/migration/track";

const base = { team: "none" as const, usage: [], storedCards: false };

describe("shopping carts", () => {
  it("covers the five named carts plus other, each with a merchant guide", () => {
    expect(carts.map((c) => c.id)).toEqual(["shopify", "woocommerce", "opencart", "adobe-commerce", "salesforce", "other"]);
    for (const c of carts) expect(guideById("merchant", c.guideId)).toBeDefined();
  });
  it("adds a cart phase only for merchants", () => {
    expect(recommendForTrack("merchant", { ...base, cart: "shopify" }).phases.some((p) => p.includes("Shopify"))).toBe(true);
    expect(recommendForTrack("acquirer", { ...base, cart: "shopify" }).phases.some((p) => p.includes("Shopify"))).toBe(false);
  });
  it("shows Carts only in the merchant nav", () => {
    expect(trackNav.merchant.some((n) => n.seg === "carts")).toBe(true);
    expect(trackNav.acquirer.some((n) => n.seg === "carts") || trackNav.integrator.some((n) => n.seg === "carts")).toBe(false);
  });
  it("mock AI plan links the cart step to its guide", () => {
    const s = { track: "merchant" as const, arb: "none" as const, arbCount: "", cim: "none" as const, cimCount: "", portal: [], hosted: [], api: [], partner: [], cart: "woocommerce" as const, merchants: "", deadline: "", notes: "" };
    expect(mockPlan(s).steps.some((st) => st.guideId === "cart-woocommerce")).toBe(true);
  });
});

describe("Visa Acceptance-confirmed cart guides", () => {
  const cases = [
    ["shopify", ["apps.shopify.com/visa-acceptance-solutions-smb", "Visa Acceptance for SMB", "Settings > Payments > Manage"]],
    ["woocommerce", ["Visa Acceptance Solutions (SMB)", "WooCommerce > Settings > Payments", "Shared Secret Key"]],
    ["opencart", ["Cybersource Configuration", "Cybersource Unified Checkout", "Extensions > Extensions > Payments"]],
    ["adobe-commerce", ["visaacceptancesolutions/module-payment:5.0.0", "VisaAcceptanceSolutions_Payment", "Stores > Configuration > Sales > Payment Methods > Visa Acceptance"]],
    ["salesforce", ["int_cybs_sfra", "bm_cybs_sfra:int_cybs_sfra:int_cybs_sfra_base:app_storefront_base", "Administration > Site Development > Site Import & Export"]],
  ] as const;

  it.each(cases)("%s uses confirmed product names and menu paths", (id, expected) => {
    const guide = guideById("merchant", `cart-${id}`)!;
    const text = [guide.summary, ...guide.steps.flatMap((s) => [s.title, s.body, s.snippet ?? ""])].join("\n");
    for (const value of expected) expect(text).toContain(value);
    expect(text).not.toContain("confirm with Visa Acceptance");
  });

  it.each(cases)("%s links to official Visa Acceptance sources", (id) => {
    const guide = guideById("merchant", `cart-${id}`)!;
    expect(guide.sources?.length).toBeGreaterThanOrEqual(4);
    expect(guide.sources?.filter((s) => s.url.startsWith("https://docs.visaacceptance.com/")).length).toBeGreaterThanOrEqual(3);
    expect(guide.sources?.every((s) => s.url.startsWith("https://"))).toBe(true);
  });
});
