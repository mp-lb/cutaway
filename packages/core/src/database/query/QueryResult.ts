import type { CellValue } from "../data/Data";
import type { ColumnRef } from "./Query";

/** The answer to a query: a grid of cells with a heading for each column. */
export type QueryResult = {
  columns: ColumnRef[];
  rows: CellValue[][];
  /** True when there were more rows than a query may return. */
  truncated: boolean;
};
