import { z } from "zod";
import type { Value } from "./Value";

/** Validates a Cutaway value: a finite number, text, true/false, null, a list or a row. */
export const valueSchema: z.ZodType<Value> = z.lazy(() =>
  z.union([
    z.number(),
    z.string(),
    z.boolean(),
    z.null(),
    z.array(valueSchema),
    z.record(z.string(), valueSchema),
  ]),
);
