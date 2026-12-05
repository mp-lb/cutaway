import { findTable } from "../schema/findTable";
import type { Database } from "./Data";
import type { ChangeResult } from "./ChangeResult";
import { firstProblemFor } from "./firstProblemFor";
import { readRowValues } from "./readRowValues";
import { tableRows } from "./tableRows";
import { withTableRows } from "./withTableRows";

/** Changes some values of a row. Columns left out keep their value. */
export const updateRow = (
  database: Database,
  tableName: string,
  id: number,
  changes: Readonly<Record<string, unknown>>,
): ChangeResult => {
  const table = findTable(database.schema, tableName);

  if (!table)
    return {
      ok: false,
      error: { message: `There's no table called "${tableName}".` },
    };

  const rows = tableRows(database.data, tableName);

  if (!rows.some((row) => row.id === id)) {
    return {
      ok: false,
      error: { message: `There's no ${tableName} row ${id}.` },
    };
  }

  const read = readRowValues(table, changes);

  if (!read.ok) return read;

  const next: Database = {
    ...database,
    data: withTableRows(
      database.data,
      tableName,
      rows.map((row) => (row.id === id ? { ...row, ...read.values } : row)),
    ),
  };

  const problem = firstProblemFor(next, tableName, id);

  return problem
    ? { ok: false, error: problem }
    : {
        ok: true,
        database: next,
        effects: [{ kind: "updated", table: tableName, id }],
      };
};
