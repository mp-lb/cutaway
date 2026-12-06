import { z } from "zod";
import type { Value } from "./Value";

/**
 * Validates a value written in a program or sent by a caller: a finite
 * number, text, true/false, null or a list of those. Rows only come from the
 * database, so they're not allowed here.
 */
export const plainValueSchema: z.ZodType<Value> = z.lazy(() =>
  z.union([
    z.number(),
    z.string(),
    z.boolean(),
    z.null(),
    z.array(plainValueSchema),
  ]),
);
