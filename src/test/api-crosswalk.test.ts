import { describe, expect, it } from "vitest";
import { apiReferenceLinks, reportingAdditions, reportingFunctionMappings, apiCrosswalkTasks, crosswalkForMapping, errorCodeMappings, filterCrosswalk, responseExamples, statusMappings } from "@/lib/migration/api-crosswalk";
import { mappingsFor } from "@/lib/migration/content";
import { segmentInOtherTrack, tracks, trackNav } from "@/lib/migration/track";

describe("payment crosswalk", () => {
  it("provides separate authorization and capture requests", () => {
    const auth = apiCrosswalkTasks.find(t => t.id === "authorize");
    const sale = apiCrosswalkTasks.find(t => t.id === "sale");
    expect(auth?.vas.payload).toMatchObject({ processingInformation: { capture: false } });
    expect(sale?.vas.payload).toMatchObject({ processingInformation: { capture: true } });
    expect(apiCrosswalkTasks.find(t => t.id === "capture")?.vas.endpoint).toBe("POST /pts/v2/payments/VAS_AUTHORIZATION_ID/captures");
  });
  it("uses the capture identifier for refund and void", () => {
    expect(apiCrosswalkTasks.find(t => t.id === "refund")?.vas.endpoint).toBe("POST /pts/v2/payments/VAS_CAPTURE_ID/refunds");
    expect(apiCrosswalkTasks.find(t => t.id === "void")?.vas.endpoint).toBe("POST /pts/v2/captures/VAS_CAPTURE_ID/voids");
  });
  it("links only existing comparison rows", () => {
    const ids = new Set(mappingsFor("merchant").map(row => row.id));
    for (const task of apiCrosswalkTasks) for (const id of task.mappingIds) expect(ids.has(id)).toBe(true);
    expect(crosswalkForMapping("aim")?.id).toBe("authorize");
    expect(crosswalkForMapping("cim")?.id).toBe("saved-card");
    expect(crosswalkForMapping("reporting-api")?.id).toBe("search");
    expect(crosswalkForMapping("users")).toBeUndefined();
  });
  it("keeps transaction review and pending processing distinct", () => {
    expect(statusMappings.find(row => row.id === "review")?.vas).toBe("AUTHORIZED_PENDING_REVIEW / PENDING_REVIEW");
    expect(statusMappings.find(row => row.id === "pending")?.vas).toBe("PENDING");
    expect(statusMappings.find(row => row.id === "declined")?.authnet).toBe('transactionResponse.responseCode = "2"');
  });
  it("searches payload fields and handles empty matches", () => {
    expect(filterCrosswalk("customerProfileId").map(t => t.id)).toEqual(["saved-card"]);
    expect(filterCrosswalk("not-a-payment-field")).toEqual([]);
    expect(filterCrosswalk("  ")).toHaveLength(7);
  });
  it("keeps authorization response layers and concrete error codes separate", () => {
    expect(responseExamples.authnet.transactionResponse.responseCode).toBe("1");
    expect(responseExamples.vas.status).toBe("AUTHORIZED");
    expect(errorCodeMappings.map(row => row.code)).toEqual(["E00003", "E00007 / 13", "6 / 7", "8", "11"]);
  });
  it("is available and preserved when switching audiences", () => {
    for (const track of tracks) {
      expect(trackNav[track].filter(item => item.seg === "api-crosswalk")).toHaveLength(1);
      expect(segmentInOtherTrack("/merchant/api-crosswalk", track)).toBe("api-crosswalk");
    }
  });
});

import { authHeaderMappings, toAuthnetXml } from "@/lib/migration/api-crosswalk";
describe("Authorize.net XML and header changes", () => {
  it("renders the same request as namespaced, escaped XML in field order", () => {
    const xml = toAuthnetXml({ createTransactionRequest: { merchantAuthentication: { name: "A&B" }, refId: "R1" } });
    expect(xml).toContain('<createTransactionRequest xmlns="AnetApi/xml/v1/schema/AnetApiSchema.xsd">');
    expect(xml).toContain("<name>A&amp;B</name>");
    expect(xml.indexOf("<merchantAuthentication>")).toBeLessThan(xml.indexOf("<refId>"));
  });
  it("moves credentials from the body to signed headers", () => {
    const vas = authHeaderMappings.map(r => r.vas).join(" ");
    for (const h of ["v-c-merchant-id", "JWT", "P12"]) expect(vas).toContain(h);
    expect(vas).not.toContain("HTTP Signature");
  });
});
import { mleMappings, exampleMleRequest } from "@/lib/migration/api-crosswalk";
describe("message-level encryption", () => {
  it("wraps requests in encryptedRequest and responses in encryptedResponse", () => {
    const vas = mleMappings.map(r => r.vas).join(" ");
    expect(exampleMleRequest).toContain('"encryptedRequest"');
    expect(vas).toContain("encryptedResponse");
    expect(vas).toContain("v-c-response-mle-kid");
  });
});
import { guideById } from "@/lib/migration/howto";
describe("message-level encryption setup guide", () => {
  it("exists in every track with sources", () => {
    for (const t of ["merchant", "acquirer", "integrator"] as const) expect(guideById(t, "mle-setup")?.sources?.length).toBeGreaterThan(0);
  });
});
import { mleFieldTrace } from "@/lib/migration/api-crosswalk";
describe("encryption field trace", () => {
  it("keeps every crosswalk field and routes the transaction ID to the encrypted response", () => {
    const task = apiCrosswalkTasks.find(t => t.id === "sale")!;
    const rows = mleFieldTrace(task);
    for (const f of task.fields) expect(rows.some(r => r.vasField === f.to)).toBe(true);
    expect(rows.find(r => r.vasField === "id")?.direction).toBe("response");
    expect(rows.find(r => r.vasField === "orderInformation.amountDetails.totalAmount")?.encryptedAt).toContain("encryptedRequest");
  });
});

describe("reporting and search function map", () => {
  it("covers every Authorize.net Transaction Reporting call once", () => {
    const calls = reportingFunctionMappings.map(row => row.authnet);
    for (const call of ["getSettledBatchListRequest", "getTransactionListRequest", "getUnsettledTransactionListRequest", "getTransactionListForCustomerRequest", "getTransactionDetailsRequest", "getBatchStatisticsRequest", "getMerchantDetailsRequest"]) expect(calls.filter(c => c.includes(call))).toHaveLength(1);
  });
  it("marks only the single-transaction lookup as a direct replacement", () => {
    expect(reportingFunctionMappings.filter(row => row.fit === "Direct").map(row => row.id)).toEqual(["transaction-details"]);
    expect(reportingFunctionMappings.find(row => row.id === "transaction-details")?.vas).toEqual(["GET /tss/v2/transactions/{id}"]);
    expect(reportingFunctionMappings.find(row => row.id === "merchant-details")?.fit).toBe("No direct equivalent");
  });
  it("only names read operations, so reference rows never change payment data", () => {
    for (const row of reportingFunctionMappings) for (const op of row.vas) expect(op).not.toMatch(/^(PUT|PATCH|DELETE) /);
    for (const row of reportingFunctionMappings) for (const op of row.vas.filter(o => o.startsWith("POST"))) expect(op).toBe("POST /tss/v2/searches");
    expect(reportingAdditions.length).toBeGreaterThan(0);
  });
  it("uses the official Developer Center sections for invoicing and Pay by Link", () => {
    expect(apiReferenceLinks.invoicing).toBe("https://developer.cybersource.com/api-reference-assets/index.html#invoicing");
    expect(apiReferenceLinks.payByLink).toBe("https://developer.cybersource.com/api-reference-assets/index.html#pay-by-link");
  });
});
