import { linksTo } from "../schema/linksTo";
import type { Database } from "./Data";
import type { LinkingRow } from "./LinkingRow";
import type { RowRef } from "./RowRef";
import { tableRows } from "./tableRows";

/** Every row, in any table, with a link pointing at the given row. */
export const linkingRows = (
  { schema, data }: Database,
  target: RowRef,
): LinkingRow[] =>
  linksTo(schema, target.table).flatMap(({ table, column }) =>
    tableRows(data, table)
      .filter((row) => row[column.name] === target.id)
      .map((row) => ({
        table,
        id: row.id,
        column,
        target: { table: target.table, id: target.id },
      })),
  );
