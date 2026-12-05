import type { Data, Row } from "../data/Data";
import { tableRows } from "../data/tableRows";
import { withTableRows } from "../data/withTableRows";

/** A copy of the data with every row of one table transformed. */
export const mapRows = (
  data: Data,
  table: string,
  change: (row: Row) => Row,
): Data => withTableRows(data, table, tableRows(data, table).map(change));
