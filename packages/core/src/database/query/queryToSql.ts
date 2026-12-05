import type { Schema } from "../schema/Schema";
import type { Query } from "./Query";
import { resolveJoin } from "./resolveJoin";
import { sqlCondition } from "./sqlCondition";
import { sqlIdentifier } from "./sqlIdentifier";

/**
 * The SQL a database would run for a query, to show what it looks like.
 * Expects a query that `checkQuery` accepts.
 */
export const queryToSql = (schema: Schema, query: Query): string => {
  const included = [query.from];
  const lines = ["SELECT *", `FROM ${sqlIdentifier(query.from)}`];

  for (const join of query.joins) {
    const resolved = resolveJoin(schema, included, join);
    const table = sqlIdentifier(join.table);
    const via = `${sqlIdentifier(join.via.table)}.${sqlIdentifier(join.via.column)}`;

    const on =
      resolved.ok && resolved.direction === "back"
        ? `${via} = ${sqlIdentifier(resolved.link.table)}.id`
        : `${table}.id = ${via}`;

    lines.push(`LEFT JOIN ${table} ON ${on}`);
    included.push(join.table);
  }

  query.filters.forEach((filter, index) => {
    lines.push(`${index === 0 ? "WHERE" : "  AND"} ${sqlCondition(filter)}`);
  });

  return `${lines.join("\n")};`;
};
