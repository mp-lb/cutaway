import type { Database } from "../data/Data";
import { emptyData } from "../data/emptyData";
import { insertRow } from "../data/insertRow";
import type { Schema } from "../schema/Schema";

type Inserts = [table: string, values: Record<string, unknown>][];

/** A database built by inserting rows in order, failing loudly on any problem. */
export const buildDatabase = (schema: Schema, inserts: Inserts): Database =>
  inserts.reduce<Database>(
    (database, [table, values]) => {
      const result = insertRow(database, table, values);

      if (!result.ok) throw new Error(`${table}: ${result.error.message}`);

      return result.database;
    },
    { schema, data: emptyData(schema) },
  );
