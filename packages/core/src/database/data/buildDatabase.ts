import type { Database } from "./Data";
import { emptyData } from "./emptyData";
import { insertRow } from "./insertRow";
import type { Schema } from "../schema/Schema";

type Inserts = [table: string, values: Record<string, unknown>][];

/** A database built by inserting rows in order. Throws on any problem, so use it only for data known to be valid, like examples and tests. */
export const buildDatabase = (schema: Schema, inserts: Inserts): Database =>
  inserts.reduce<Database>(
    (database, [table, values]) => {
      const result = insertRow(database, table, values);

      if (!result.ok) throw new Error(`${table}: ${result.error.message}`);

      return result.database;
    },
    { schema, data: emptyData(schema) },
  );
