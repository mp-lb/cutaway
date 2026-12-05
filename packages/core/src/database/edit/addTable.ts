import type { ChangeResult } from "../data/ChangeResult";
import type { Database } from "../data/Data";
import { commitSchemaChange } from "./commitSchemaChange";

/** Adds an empty table with no columns besides its id. */
export const addTable = (database: Database, name: string): ChangeResult =>
  commitSchemaChange({
    schema: { tables: [...database.schema.tables, { name, columns: [] }] },
    data: { ...database.data, [name]: { nextId: 1, rows: [] } },
  });
