import { describe, expect, it } from "vitest";
import { compareAreaIds, compareAreaNames, mappings, mappingsFor } from "@/lib/migration/content";
import { sideBySideForMapping } from "@/lib/migration/side-by-side";
import { crosswalkForMapping } from "@/lib/migration/api-crosswalk";

const merchantRow = (id: string) => mappingsFor("merchant").find((row) => row.id === id);

describe("interaction-based comparison", () => {
  it("offers the four requested groups in a stable order", () => {
    expect(compareAreaIds).toEqual(["portal", "hosted", "api", "isv"]);
    expect(compareAreaNames.portal).toBe("Portal Interactions");
    expect(compareAreaNames.hosted).toBe("Hosted Solutions");
  });

  it("separates saved-customer portal, hosted and API interactions", () => {
    expect(merchantRow("cim-portal")?.compareArea).toBe("portal");
    expect(merchantRow("accept-customer")?.compareArea).toBe("hosted");
    expect(merchantRow("cim")?.compareArea).toBe("api");
    const hostedCustomerRows = mappingsFor("merchant").filter((row) => row.compareArea === "hosted" && row.authnet.includes("Customer Information Manager"));
    expect(hostedCustomerRows.map((row) => row.id)).toEqual(["accept-customer"]);
  });

  it("keeps recurring billing in portal and API interactions without a duplicate hosted row", () => {
    expect(merchantRow("arb-portal")?.compareArea).toBe("portal");
    expect(merchantRow("arb-api")?.compareArea).toBe("api");
    expect(merchantRow("arb")).toBeUndefined();
  });

  it("describes the Authorize.net API formats on the saved-customer and recurring rows", () => {
    for (const id of ["cim", "arb-api"]) {
      const authnet = merchantRow(id)?.authnet ?? "";
      expect(authnet, id).toContain("XML");
      expect(authnet, id).toContain("JSON");
      expect(authnet, id).toContain("SOAP");
    }
    expect(merchantRow("soap")).toBeUndefined();
  });

  it("puts no-code invoicing and payment links under portal interactions", () => {
    expect(merchantRow("invoicing")?.compareArea).toBe("portal");
    expect(merchantRow("paylink")?.compareArea).toBe("portal");
  });

  it("offers Visa Acceptance-only invoicing and payment-link API interactions", () => {
    for (const [id, endpoint, guideId] of [
      ["invoicing-api", "/invoicing/v2/invoices", "invoicing-setup"],
      ["paylink-api", "/ipl/v2/payment-links", "pay-by-link"],
    ]) {
      const row = merchantRow(id ?? "");
      expect(row?.compareArea).toBe("api");
      expect(row?.vas).toContain(endpoint);
      expect(row?.authnet).toContain("No direct");
      expect(row?.notes).toContain("on by default");
      expect(row?.guideId).toBe(guideId);
      expect(sideBySideForMapping(id ?? "")).toBeUndefined();
      expect(crosswalkForMapping(id ?? "")).toBeUndefined();
    }
  });

  it("keeps portal walkthroughs and API crosswalks on their matching interactions", () => {
    expect(sideBySideForMapping("cim-portal")?.id).toBe("saved-customer");
    expect(sideBySideForMapping("cim")).toBeUndefined();
    expect(crosswalkForMapping("cim")?.id).toBe("saved-card");
    expect(sideBySideForMapping("paylink")).toBeUndefined();
    expect(sideBySideForMapping("invoicing")?.id).toBe("invoice");
  });

  it("recommends current hosted solutions instead of Secure Acceptance", () => {
    const destinations = mappings.map((row) => `${row.vas} ${row.notes}`).join(" ");
    expect(destinations).not.toContain("Secure Acceptance");
    expect(merchantRow("sim")?.vas).toBe("Unified Checkout");
    expect(merchantRow("dpm")?.vas).toBe("Unified Checkout");
    expect(merchantRow("acceptjs")?.vas).toBe("Unified Checkout");
    expect(merchantRow("simple-checkout")?.vas).toBe("Pay by Link");
  });

  it("gives shopping carts and platform plugins their own ISV group", () => {
    const cartRows = mappings.filter((row) => row.id.startsWith("cart-"));
    expect(cartRows).toHaveLength(5);
    expect(cartRows.every((row) => row.compareArea === "isv")).toBe(true);
    expect(merchantRow("cart-shopify")?.compareArea).toBe("isv");
  });
});
