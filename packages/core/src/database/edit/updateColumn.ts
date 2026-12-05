import type { ChangeResult } from "../data/ChangeResult";
import type { Database } from "../data/Data";
import type { Column } from "../schema/Schema";
import { findTable } from "../schema/findTable";
import { commitSchemaChange } from "./commitSchemaChange";
import { convertCell } from "./convertCell";
import { mapRows } from "./mapRows";
import { mapTable } from "./mapTable";
import { missingTable } from "./missingTable";

/**
 * Replaces a column's definition: its name, type, rules or link. Existing
 * values move with a rename and are converted for a new type. The change is
 * refused if any existing row wouldn't fit.
 */
export const updateColumn = (
  database: Database,
  table: string,
  columnName: string,
  column: Column,
): ChangeResult => {
  const found = findTable(database.schema, table);

  if (!found) return missingTable(table);

  if (!found.columns.some(({ name }) => name === columnName)) {
    return {
      ok: false,
      error: { message: `${table} has no column called "${columnName}".` },
    };
  }

  return commitSchemaChange({
    schema: mapTable(database.schema, table, (current) => ({
      ...current,
      columns: current.columns.map((existing) =>
        existing.name === columnName ? column : existing,
      ),
    })),
    data: mapRows(database.data, table, (row) => {
      const { [columnName]: value = null, ...rest } = row;

      return {
        ...rest,
        id: row.id,
        [column.name]: convertCell(value, column.type),
      };
    }),
  });
};
