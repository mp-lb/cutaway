import type { Schema } from "../schema/Schema";
import type { Query, QueryJoin } from "./Query";
import { resolveJoin } from "./resolveJoin";

/**
 * A query without one of its joins. Later joins that relied on it, and
 * filters on tables no longer in the query, go too.
 */
export const removeQueryJoin = (
  schema: Schema,
  query: Query,
  index: number,
): Query => {
  const included = [query.from];
  const joins: QueryJoin[] = [];

  query.joins.forEach((join, position) => {
    if (position === index) return;
    if (!resolveJoin(schema, included, join).ok) return;
    joins.push(join);
    included.push(join.table);
  });

  return {
    from: query.from,
    joins,
    filters: query.filters.filter(({ table }) => included.includes(table)),
  };
};
