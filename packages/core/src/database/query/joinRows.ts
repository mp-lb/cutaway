import type { Data } from "../data/Data";
import { tableRows } from "../data/tableRows";
import type { QueryJoin } from "./Query";
import type { CombinedRow } from "./CombinedRow";
import type { ResolvedJoin } from "./ResolvedJoin";

/**
 * Left-joins a table onto the combined rows. Following a link forward finds
 * at most one row; following it back can find many, and each makes its own
 * combined row. Rows with no match stay, with nothing from the new table.
 */
export const joinRows = (
  data: Data,
  rows: CombinedRow[],
  { table, via }: QueryJoin,
  { direction, link }: ResolvedJoin,
): CombinedRow[] => {
  const candidates = tableRows(data, table);

  return rows.flatMap((row) => {
    const matches =
      direction === "forward"
        ? candidates.filter(({ id }) => id === row[via.table]?.[via.column])
        : candidates.filter(
            (candidate) =>
              row[link.table] && candidate[via.column] === row[link.table]?.id,
          );

    return matches.length === 0
      ? [{ ...row, [table]: null }]
      : matches.map((match) => ({ ...row, [table]: match }));
  });
};
