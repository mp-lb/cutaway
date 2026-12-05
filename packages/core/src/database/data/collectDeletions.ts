import type { Database } from "./Data";
import type { RowRef } from "./RowRef";
import { linkingRows } from "./linkingRows";
import { rowKey } from "./rowKey";

/**
 * The row being deleted plus every row that "cascade" links would delete
 * along with it, following chains (and cycles) of links.
 */
export const collectDeletions = (
  database: Database,
  start: RowRef,
): RowRef[] => {
  const doomed = [start];
  const seen = new Set([rowKey(start)]);

  for (let index = 0; index < doomed.length; index += 1) {
    const current = doomed[index];

    if (!current) break;

    for (const linking of linkingRows(database, current)) {
      if (linking.column.onDelete !== "cascade" || seen.has(rowKey(linking)))
        continue;

      seen.add(rowKey(linking));
      doomed.push({ table: linking.table, id: linking.id });
    }
  }

  return doomed;
};
