import type { ChangeResult } from "../data/ChangeResult";
import type { Database } from "../data/Data";
import { findTable } from "../schema/findTable";
import { commitSchemaChange } from "./commitSchemaChange";
import { mapRows } from "./mapRows";
import { mapTable } from "./mapTable";
import { missingTable } from "./missingTable";

/** Removes a column and its values from every row. */
export const removeColumn = (
  database: Database,
  table: string,
  columnName: string,
): ChangeResult => {
  if (!findTable(database.schema, table)) return missingTable(table);

  return commitSchemaChange({
    schema: mapTable(database.schema, table, (found) => ({
      ...found,
      columns: found.columns.filter(({ name }) => name !== columnName),
    })),
    data: mapRows(database.data, table, (row) => ({
      ...Object.fromEntries(
        Object.entries(row).filter(([name]) => name !== columnName),
      ),
      id: row.id,
    })),
  });
};
