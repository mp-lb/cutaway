import type { Database } from "../data/Data";
import { tableRows } from "../data/tableRows";
import { findTable } from "../schema/findTable";
import type { ColumnRef, Query } from "./Query";
import type { QueryProblem } from "./QueryProblem";
import type { QueryResult } from "./QueryResult";
import type { CombinedRow } from "./CombinedRow";
import { checkQuery } from "./checkQuery";
import { joinRows } from "./joinRows";
import { matchesFilter } from "./matchesFilter";
import { resolveJoin } from "./resolveJoin";

/** The most rows a query returns, and the most it builds along the way. */
export const maxQueryRows = 1000;
const maxWorkingRows = 20_000;

export type RunQueryResult =
  | { ok: true; result: QueryResult }
  | { ok: false; problems: QueryProblem[] };

/** Runs a query against a database. Invalid queries return their problems. */
export const runQuery = (database: Database, query: Query): RunQueryResult => {
  const { schema, data } = database;
  const problems = checkQuery(schema, query);

  if (problems.length > 0) return { ok: false, problems };

  let rows: CombinedRow[] = tableRows(data, query.from).map((row) => ({
    [query.from]: row,
  }));

  let truncated = false;
  const included = [query.from];

  for (const join of query.joins) {
    const resolved = resolveJoin(schema, included, join);

    if (!resolved.ok) throw new Error(resolved.message);
    rows = joinRows(data, rows, join, resolved);
    included.push(join.table);

    if (rows.length > maxWorkingRows) {
      rows = rows.slice(0, maxWorkingRows);
      truncated = true;
    }
  }

  const matching = rows.filter((row) =>
    query.filters.every((filter) =>
      matchesFilter(row[filter.table]?.[filter.column] ?? null, filter),
    ),
  );

  const columns: ColumnRef[] = included.flatMap((table) => [
    { table, column: "id" },
    ...(findTable(schema, table)?.columns ?? []).map(({ name }) => ({
      table,
      column: name,
    })),
  ]);

  return {
    ok: true,
    result: {
      columns,
      rows: matching
        .slice(0, maxQueryRows)
        .map((row) =>
          columns.map(({ table, column }) => row[table]?.[column] ?? null),
        ),
      truncated: truncated || matching.length > maxQueryRows,
    },
  };
};
