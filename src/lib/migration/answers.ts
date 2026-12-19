import { z } from "zod";

// Plan answers in the URL. The track comes from the path, so there is no role field.
export const answersSearchSchema = z.object({
  usage: z.string().optional(),
  team: z.string().optional(),
  merchants: z.number().optional().catch(undefined),
  boarding: z.string().optional(),
  integration: z.string().optional(),
  credentials: z.string().optional(),
  cart: z.string().optional(),
  cards: z.boolean().optional().catch(undefined),
  arbHow: z.string().optional(),
  cimHow: z.string().optional(),
});
