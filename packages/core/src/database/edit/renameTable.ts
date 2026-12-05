import type { ChangeResult } from "../data/ChangeResult";
import type { Database } from "../data/Data";
import { findTable } from "../schema/findTable";
import { commitSchemaChange } from "./commitSchemaChange";
import { missingTable } from "./missingTable";

/** Renames a table, along with every link that points at it. */
export const renameTable = (
  database: Database,
  from: string,
  to: string,
): ChangeResult => {
  if (!findTable(database.schema, from)) return missingTable(from);

  const tables = database.schema.tables.map((table) => ({
    name: table.name === from ? to : table.name,
    columns: table.columns.map((column) =>
      column.type === "link" && column.table === from
        ? { ...column, table: to }
        : column,
    ),
  }));

  const data = Object.fromEntries(
    Object.entries(database.data).map(([name, rows]) => [
      name === from ? to : name,
      rows,
    ]),
  );

  return commitSchemaChange({ schema: { tables }, data });
};
