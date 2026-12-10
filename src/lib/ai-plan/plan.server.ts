import { GatewayError, PaymentRequiredError, RateLimitError, streamResponse } from "@lovable.dev/ai-gateway";
import { describeSetup, planInstructions, planJsonSchema, type AiPlan, type AiPlanResult, type Setup } from "./schema";

export async function generateMovePlan(setup: Setup): Promise<AiPlanResult> {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6.1-sol",
      instructions: planInstructions,
      input: describeSetup(setup),
      text: { format: { type: "json_schema", name: "move_plan", schema: planJsonSchema, strict: true } },
    });
    let text = "";
    for await (const ev of stream) {
      if (ev.type === "response.output_text.delta") text += ev.delta;
    }
    const plan = JSON.parse(text) as AiPlan;
    plan.steps.sort((a, b) => a.priority - b.priority);
    return { ok: true, plan };
  } catch (err) {
    console.error("AI move plan failed", err instanceof GatewayError ? { code: err.code, ids: err.ids } : err);
    if (err instanceof PaymentRequiredError) return { ok: false, error: "The AI service is out of credits. Add credits and try again." };
    if (err instanceof RateLimitError) return { ok: false, error: "Too many requests right now. Wait a minute and try again." };
    return { ok: false, error: "We couldn't create the plan. Your answers are kept, so you can try again." };
  }
}
