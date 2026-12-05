import { z } from "zod";
import type { SavedQuery } from "./SavedQuery";
import { querySchema } from "./querySchema";

/** The JSON shape of a saved query. */
export const savedQuerySchema: z.ZodType<SavedQuery> = z.strictObject({
  name: z.string(),
  query: querySchema,
});
