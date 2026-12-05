import type { CellValue } from "../data/Data";

/**
 * How a filter compares a column with its value. `empty` and `not_empty`
 * take no value. Like SQL, a comparison never matches an empty cell, so use
 * `empty` to find those.
 */
export const filterOperators = [
  "equals",
  "not_equals",
  "greater",
  "less",
  "at_least",
  "at_most",
  "contains",
  "empty",
  "not_empty",
] as const;

export type FilterOperator = (typeof filterOperators)[number];

/** A column of a table in the query. `id` names the automatic id column. */
export type ColumnRef = { table: string; column: string };

/**
 * Brings another table into the query by following a link column, `via`.
 * The link can point either way: from a table already in the query to the
 * new table, or from the new table back to one already in the query.
 *
 * Joins are always left joins: no row is dropped for having no match. Its
 * columns from the joined table are just empty.
 */
export type QueryJoin = { table: string; via: ColumnRef };

/** Keeps only rows where a column compares with a value. */
export type QueryFilter = ColumnRef & {
  operator: FilterOperator;
  /** Null for `empty` and `not_empty`. */
  value: CellValue;
};

/**
 * A question to ask the data: start from one table, join others in, and keep
 * the rows that pass every filter. Each table can appear once.
 */
export type Query = {
  from: string;
  joins: QueryJoin[];
  filters: QueryFilter[];
};
