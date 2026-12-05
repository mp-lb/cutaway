import type { Data } from "./Data";
import type { Schema } from "../schema/Schema";

/** Data with no rows in any table. */
export const emptyData = (schema: Schema): Data =>
  Object.fromEntries(
    schema.tables.map(({ name }) => [name, { nextId: 1, rows: [] }]),
  );
