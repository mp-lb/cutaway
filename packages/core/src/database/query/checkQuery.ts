import type { Schema } from "../schema/Schema";
import { findTable } from "../schema/findTable";
import type { Query } from "./Query";
import type { QueryProblem } from "./QueryProblem";
import { checkFilter } from "./checkFilter";
import { findInputClash } from "./findInputClash";
import { queryInputs } from "./queryInputs";
import { resolveJoin } from "./resolveJoin";

/** Everything wrong with a query, checked against a schema. */
export const checkQuery = (schema: Schema, query: Query): QueryProblem[] => {
  if (!findTable(schema, query.from)) {
    return [{ message: `There's no table called "${query.from}".` }];
  }

  const problems: QueryProblem[] = [];
  const included = [query.from];

  query.joins.forEach((join, index) => {
    const resolved = resolveJoin(schema, included, join);

    if (resolved.ok) included.push(join.table);
    else problems.push({ message: resolved.message, join: index });
  });

  const inputs = queryInputs(schema, query);

  query.filters.forEach((filter, index) => {
    const message =
      checkFilter(schema, included, filter) ??
      findInputClash(schema, inputs, filter);

    if (message) problems.push({ message, filter: index });
  });

  return problems;
};
