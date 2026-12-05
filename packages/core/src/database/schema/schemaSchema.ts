import { z } from "zod";
import { deleteRules, valueColumnTypes, type Schema } from "./Schema";

const columnBase = {
  name: z.string(),
  required: z.boolean(),
  unique: z.boolean(),
};

const column = z.discriminatedUnion("type", [
  z.strictObject({ ...columnBase, type: z.enum(valueColumnTypes) }),
  z.strictObject({
    ...columnBase,
    type: z.literal("link"),
    table: z.string(),
    onDelete: z.enum(deleteRules),
  }),
]);

/** The JSON shape of a schema. Objects are strict to catch typos. */
export const schemaSchema: z.ZodType<Schema> = z.strictObject({
  tables: z.array(
    z.strictObject({ name: z.string(), columns: z.array(column) }),
  ),
});
