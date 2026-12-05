import type { ColumnRef, Query } from "./Query";

/** A query with one table's column renamed everywhere it appears. */
export const renameColumnInQuery = (
  query: Query,
  table: string,
  from: string,
  to: string,
): Query => {
  const rename = <T extends ColumnRef>(ref: T): T =>
    ref.table === table && ref.column === from ? { ...ref, column: to } : ref;

  return {
    ...query,
    joins: query.joins.map((join) => ({ ...join, via: rename(join.via) })),
    filters: query.filters.map(rename),
  };
};
