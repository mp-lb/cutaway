import type { Database } from "./Data";
import type { ChangeResult } from "./ChangeResult";
import { insertRow } from "./insertRow";
import { updateRow } from "./updateRow";

/**
 * Saves a row: with an `id`, changes that row (columns left out keep their
 * value); without one, adds a new row. An empty id counts as no id.
 */
export const upsertRow = (
  database: Database,
  tableName: string,
  values: Readonly<Record<string, unknown>>,
): ChangeResult => {
  const { id, ...rest } = values;

  if (id === undefined || id === null) {
    return insertRow(database, tableName, rest);
  }

  if (typeof id !== "number") {
    return {
      ok: false,
      error: { message: "A row's id must be a number.", column: "id" },
    };
  }

  return updateRow(database, tableName, id, rest);
};
