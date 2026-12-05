import type { Database } from "./Data";
import type { ChangeEffect, ChangeResult } from "./ChangeResult";
import type { LinkingRow } from "./LinkingRow";
import type { RowRef } from "./RowRef";
import { collectDeletions } from "./collectDeletions";
import { linkingRows } from "./linkingRows";
import { rowKey } from "./rowKey";
import { tableRows } from "./tableRows";
import { withTableRows } from "./withTableRows";

const describeBlocker = (start: RowRef, blocker: LinkingRow) =>
  `Can't delete ${start.table} row ${start.id}: ${blocker.table} row ${blocker.id} links to ` +
  `${blocker.target.table} row ${blocker.target.id} through "${blocker.column.name}", which blocks deletes.`;

/**
 * Deletes a row and applies every delete rule that points at it: "cascade"
 * rows are deleted too, "clear" links are emptied, and any "block" link from
 * a row that would survive stops the whole delete.
 */
export const deleteRow = (
  database: Database,
  table: string,
  id: number,
): ChangeResult => {
  const start = { table, id };

  if (!tableRows(database.data, table).some((row) => row.id === id)) {
    return { ok: false, error: { message: `There's no ${table} row ${id}.` } };
  }

  const doomed = collectDeletions(database, start);
  const doomedKeys = new Set(doomed.map((ref) => rowKey(ref)));

  const survivors = doomed
    .flatMap((ref) => linkingRows(database, ref))
    .filter((linking) => !doomedKeys.has(rowKey(linking)));

  const blockers = survivors.filter(
    ({ column }) => column.onDelete === "block",
  );

  if (blockers[0]) {
    return {
      ok: false,
      error: {
        message: describeBlocker(start, blockers[0]),
        blockedBy: blockers.map((blocker) => ({
          table: blocker.table,
          id: blocker.id,
        })),
      },
    };
  }

  const cleared = survivors.filter(({ column }) => column.onDelete === "clear");
  let data = database.data;

  for (const name of Object.keys(data)) {
    const rows = tableRows(data, name)
      .filter((row) => !doomedKeys.has(rowKey({ table: name, id: row.id })))
      .map((row) => {
        const clears = cleared.filter(
          (link) => link.table === name && link.id === row.id,
        );

        return clears.reduce(
          (next, link) => ({ ...next, [link.column.name]: null }),
          row,
        );
      });

    data = withTableRows(data, name, rows);
  }

  const effects: ChangeEffect[] = [
    ...doomed.map(({ via, ...ref }) => ({
      kind: "deleted" as const,
      ...ref,
      ...(via ? { via } : {}),
    })),
    ...cleared.map((link) => ({
      kind: "cleared" as const,
      table: link.table,
      id: link.id,
      column: link.column.name,
      via: { column: link.column.name, target: link.target },
    })),
  ];

  return { ok: true, database: { ...database, data }, effects };
};
