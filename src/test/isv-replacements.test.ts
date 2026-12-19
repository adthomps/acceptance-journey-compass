import { describe, expect, it } from "vitest";
import { isvReplacements, isvReplacementById } from "@/lib/migration/content";
import { guideById } from "@/lib/migration/howto";

describe("SMB replacement catalogue", () => {
  it("preserves the four owner-supplied marketplace listings", () => {
    const expected = {
      "adobe-commerce": "https://commercemarketplace.adobe.com/cybersource-module-visa-acceptance-smb.html",
      opencart: "https://www.opencart.com/index.php?route=marketplace/extension/info&extension_id=49665&filter_member=Visa%20Acceptance",
      prestashop: "https://addons.prestashop.com/en/payment-card-wallet/98860-visa-acceptance-solutions-smb.html",
      shopify: "https://apps.shopify.com/visa-acceptance-solutions-smb",
    };
    for (const [id, url] of Object.entries(expected)) {
      expect(isvReplacementById(id)?.url).toBe(url);
      expect(isvReplacementById(id)?.status).toBe("Marketplace listing");
    }
  });
  it("does not turn unconfirmed accounting connectors into available replacements", () => {
    for (const id of ["quickbooks", "sage"]) {
      expect(isvReplacementById(id)?.status).toBe("To be determined");
      expect(isvReplacementById(id)?.url).toBeUndefined();
    }
    expect(isvReplacementById("netsuite")?.status).toBe("Documented integration");
    expect(isvReplacementById("woocommerce")?.url).toBe("https://wordpress.org/plugins/visa-acceptance-solutions-smb/");
  });
  it("links the existing move guides to their current SMB packages", () => {
    for (const id of ["shopify", "woocommerce", "opencart", "adobe-commerce"]) {
      expect(guideById("merchant", `cart-${id}`)?.sources?.map((source) => source.url)).toContain(isvReplacementById(id)?.url);
    }
    expect(new Set(isvReplacements.map((item) => item.id)).size).toBe(isvReplacements.length);
  });
});