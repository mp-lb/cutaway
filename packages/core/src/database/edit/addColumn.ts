import type { ChangeResult } from "../data/ChangeResult";
import type { Database } from "../data/Data";
import type { Column } from "../schema/Schema";
import { findTable } from "../schema/findTable";
import { commitSchemaChange } from "./commitSchemaChange";
import { mapRows } from "./mapRows";
import { mapTable } from "./mapTable";
import { missingTable } from "./missingTable";

/**
 * Adds a column. Existing rows start with no value in it, so a required
 * column can only be added to a table with no rows.
 */
export const addColumn = (
  database: Database,
  table: string,
  column: Column,
): ChangeResult => {
  if (!findTable(database.schema, table)) return missingTable(table);

  return commitSchemaChange({
    schema: mapTable(database.schema, table, (found) => ({
      ...found,
      columns: [...found.columns, column],
    })),
    data: mapRows(database.data, table, (row) => ({
      ...row,
      [column.name]: null,
    })),
  });
};
