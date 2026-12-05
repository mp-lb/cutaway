import { findTable } from "../schema/findTable";
import type { Database, Row } from "./Data";
import type { ChangeResult } from "./ChangeResult";
import { firstProblemFor } from "./firstProblemFor";
import { readRowValues } from "./readRowValues";
import { tableRows } from "./tableRows";
import { withTableRows } from "./withTableRows";

/** Adds a row. Columns left out are empty. The row gets the next id. */
export const insertRow = (
  database: Database,
  tableName: string,
  values: Readonly<Record<string, unknown>>,
): ChangeResult => {
  const table = findTable(database.schema, tableName);

  if (!table)
    return {
      ok: false,
      error: { message: `There's no table called "${tableName}".` },
    };

  const read = readRowValues(table, values);

  if (!read.ok) return read;

  const id = database.data[tableName]?.nextId ?? 1;

  const row: Row = {
    id,
    ...Object.fromEntries(table.columns.map(({ name }) => [name, null])),
    ...read.values,
  };

  const next: Database = {
    ...database,
    data: withTableRows(
      database.data,
      tableName,
      [...tableRows(database.data, tableName), row],
      id + 1,
    ),
  };

  const problem = firstProblemFor(next, tableName, id);

  return problem
    ? { ok: false, error: problem }
    : {
        ok: true,
        database: next,
        effects: [{ kind: "inserted", table: tableName, id }],
      };
};
