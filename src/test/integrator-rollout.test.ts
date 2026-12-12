import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { routeTree } from "@/routeTree.gen";
import { guideById, guidesFor } from "@/lib/migration/howto";
import { integratorRolloutMappings, integratorRolloutPhases, rolloutMappingsForPhase } from "@/lib/migration/integrator-rollout";
import { trackNav } from "@/lib/migration/track";

describe("integrator merchant rollout plan", () => {
  it("maps every merchant guide exactly once to a valid phase and integrator guide", () => {
    const merchantIds = guidesFor("merchant").map((guide) => guide.id);
    const mappedIds = integratorRolloutMappings.map((mapping) => mapping.merchantGuideId);
    expect(mappedIds).toHaveLength(merchantIds.length);
    expect(new Set(mappedIds).size).toBe(mappedIds.length);
    expect(mappedIds.sort()).toEqual(merchantIds.sort());
    for (const mapping of integratorRolloutMappings) {
      expect(guideById("integrator", mapping.integratorGuideId), mapping.merchantGuideId).toBeDefined();
      expect(integratorRolloutPhases.some((phase) => phase.id === mapping.phase), mapping.merchantGuideId).toBe(true);
      expect(mapping.risk.length).toBeGreaterThan(0);
      expect(mapping.mitigation.length).toBeGreaterThan(0);
      expect(mapping.nextStep.length).toBeGreaterThan(0);
    }
  });

  it("keeps all six phases populated with actionable next steps", () => {
    expect(integratorRolloutPhases).toHaveLength(6);
    for (const phase of integratorRolloutPhases) {
      expect(rolloutMappingsForPhase(phase.id).length, phase.id).toBeGreaterThan(0);
      expect(phase.nextSteps.length, phase.id).toBeGreaterThanOrEqual(2);
    }
  });

  it("provides the rollout route and navigation only for partner tracks", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/integrator/rollout").at(-1)?.routeId).toBe("/$track/rollout");
    expect(trackNav.integrator.some((item) => item.seg === "rollout")).toBe(true);
    expect(trackNav.merchant.some((item) => item.seg === "rollout")).toBe(false);
    expect(trackNav.acquirer.some((item) => item.seg === "rollout")).toBe(true);
  });
});
