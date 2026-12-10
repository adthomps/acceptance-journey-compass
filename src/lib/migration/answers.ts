import { z } from "zod";

export const answersSearchSchema = z.object({
  role: z.string().optional(),
  usage: z.string().optional(),
  team: z.string().optional(),
  merchants: z.number().optional().catch(undefined),
  cards: z.boolean().optional().catch(undefined),
});
