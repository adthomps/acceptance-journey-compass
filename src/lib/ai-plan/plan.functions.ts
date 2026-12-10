import { createServerFn } from "@tanstack/react-start";
import { setupSchema, type AiPlanResult } from "./schema";
import { generateMovePlan } from "./plan.server";

export const createAiMovePlan = createServerFn({ method: "POST" })
  .inputValidator((d) => setupSchema.parse(d))
  .handler(async ({ data }): Promise<AiPlanResult> => generateMovePlan(data));
