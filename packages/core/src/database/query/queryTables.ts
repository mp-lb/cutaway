import type { Query } from "./Query";

/** The tables in a query, starting table first. */
export const queryTables = (query: Query): string[] => [
  query.from,
  ...query.joins.map(({ table }) => table),
];
