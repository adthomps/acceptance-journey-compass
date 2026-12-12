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
