import { describe, expect, it } from "vitest";
import { buildCustomerMappingTemplate, customerMappingFields, hasCustomerMapping } from "@/lib/migration/customer-mapping";
import { buildBlueprint, buildPrompt } from "@/lib/export";
import { parseBlueprint } from "@/lib/export/import";
import { guideById } from "@/lib/migration/howto";

describe("mapping-only customer blueprint", () => {
  it("starts with unknown identifiers, environment and merchant scope rather than invented values", () => {
    const template = buildCustomerMappingTemplate();
    expect(template.environment).toBeNull();
    expect(Object.values(template.merchantScope)).toEqual([null, null]);
    expect(template.manualMoveConfirmed).toBe(false);
    expect(template.mappings[0]?.authnet).toEqual({ customerProfileId: null, customerPaymentProfileId: null });
    expect(template.mappings[0]?.tms).toEqual({ customerTokenId: null, customerPaymentInstrumentId: null, instrumentIdentifierId: null });
    expect(template.mappings[0]?.verification.status).toBe("needs-confirmation");
  });
  it("uses documented identifier fields without a card or credential storage field", () => {
    expect(customerMappingFields.find(field => field.key === "authnet.customerPaymentProfileId")?.source).toBe("profile.paymentProfiles[].customerPaymentProfileId");
    expect(customerMappingFields.find(field => field.key === "authnet.customerPaymentProfileId")?.target).toBe("_embedded.paymentInstruments[].id");
    expect(JSON.stringify(buildCustomerMappingTemplate().mappings)).not.toMatch(/cardNumber|securityCode|transactionKey|email|billTo|expiration/);
  });
  it("requires merchant and environment separation and confirmation rather than automatic matching", () => {
    const instructions = buildCustomerMappingTemplate().instructions.join(" ");
    expect(instructions).toContain("one file per merchant and environment");
    expect(instructions).toContain("Production or Sandbox");
    expect(instructions).toContain("Preserve identifiers as strings");
    expect(instructions).toContain("Do not guess or match cards by list position");
    expect(instructions).toContain("does not import, edit or validate mapping rows");
  });
  it("includes the worksheet in existing guide blueprints without treating it as imported payment data", () => {
    const guide = guideById("merchant", "cim-tokens")!;
    const input = { track: "merchant" as const, areas: [guide.area], howto: guide };
    const blueprint = buildBlueprint(input);
    expect(blueprint.customerMapping).toEqual(buildCustomerMappingTemplate());
    const result = parseBlueprint(JSON.stringify(blueprint));
    expect(result.ok && result.blueprint.guide?.id).toBe("cim-tokens");
    expect(result.ok && Object.keys(result.blueprint)).not.toContain("customerMapping");
    expect(buildPrompt(input, "developer")).toContain('"format": "customer-profile-token-mapping"');
    expect(buildBlueprint({ track: "merchant", areas: ["api"] })).not.toHaveProperty("customerMapping");
  });
  it("makes new templates independently and exposes only relevant guide sections", () => {
    const first = buildCustomerMappingTemplate();
    first.mappings.length = 0;
    expect(buildCustomerMappingTemplate().mappings).toHaveLength(1);
    for (const id of ["cim-tokens", "stored-data-plan", "acq-stored-data", "int-stored-data"]) expect(hasCustomerMapping(id)).toBe(true);
    expect(hasCustomerMapping("rest-payment")).toBe(false);
  });
});
