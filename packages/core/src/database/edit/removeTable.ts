import type { ChangeResult } from "../data/ChangeResult";
import type { Database } from "../data/Data";
import { findTable } from "../schema/findTable";
import { linksTo } from "../schema/linksTo";
import { commitSchemaChange } from "./commitSchemaChange";
import { missingTable } from "./missingTable";

/** Removes a table and its rows. Refused while another table links to it. */
export const removeTable = (database: Database, name: string): ChangeResult => {
  if (!findTable(database.schema, name)) return missingTable(name);

  const incoming = linksTo(database.schema, name).find(
    ({ table }) => table !== name,
  );

  if (incoming) {
    return {
      ok: false,
      error: {
        message: `${incoming.table} links to this table through "${incoming.column.name}". Remove or change that link first.`,
      },
    };
  }

  const data = { ...database.data };

  delete data[name];

  return commitSchemaChange({
    schema: {
      tables: database.schema.tables.filter((table) => table.name !== name),
    },
    data,
  });
};
