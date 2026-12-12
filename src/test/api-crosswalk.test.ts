import { describe, expect, it } from "vitest";
import { apiCrosswalkTasks, crosswalkForMapping, errorCodeMappings, filterCrosswalk, responseExamples, statusMappings } from "@/lib/migration/api-crosswalk";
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
