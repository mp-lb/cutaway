import type { Data, Row } from "./Data";

/** The rows of a table, or none if it has no data yet. */
export const tableRows = (data: Data, table: string): Row[] =>
  data[table]?.rows ?? [];
