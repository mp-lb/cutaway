import type { EffectCause } from "./ChangeResult";
import type { Database } from "./Data";
import type { RowRef } from "./RowRef";
import { linkingRows } from "./linkingRows";
import { rowKey } from "./rowKey";

/** A row to delete, and the link that pulled it in when it cascaded. */
export type Deletion = RowRef & { via?: EffectCause };

/**
 * The row being deleted plus every row that "cascade" links would delete
 * along with it, following chains (and cycles) of links.
 */
export const collectDeletions = (
  database: Database,
  start: RowRef,
): Deletion[] => {
  const doomed: Deletion[] = [start];
  const seen = new Set([rowKey(start)]);

  for (let index = 0; index < doomed.length; index += 1) {
    const current = doomed[index];

    if (!current) break;

    for (const linking of linkingRows(database, current)) {
      if (linking.column.onDelete !== "cascade" || seen.has(rowKey(linking)))
        continue;

      seen.add(rowKey(linking));
      doomed.push({
        table: linking.table,
        id: linking.id,
        via: { column: linking.column.name, target: linking.target },
      });
    }
  }

  return doomed;
};
