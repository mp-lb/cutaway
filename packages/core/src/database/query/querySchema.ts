import { z } from "zod";
import { filterOperators, type Query } from "./Query";

const columnRef = { table: z.string(), column: z.string() };

/** The JSON shape of a query. Objects are strict to catch typos. */
export const querySchema: z.ZodType<Query> = z.strictObject({
  from: z.string(),
  joins: z.array(
    z.strictObject({ table: z.string(), via: z.strictObject(columnRef) }),
  ),
  filters: z.array(
    z.strictObject({
      ...columnRef,
      operator: z.enum(filterOperators),
      value: z.union([
        z.number(),
        z.string(),
        z.boolean(),
        z.null(),
        z.strictObject({ input: z.string() }),
      ]),
    }),
  ),
});
