import type { QueryFilter } from "./Query";
import { isQueryInputRef } from "./isQueryInputRef";
import { sqlIdentifier } from "./sqlIdentifier";
import { snakeCase } from "./snakeCase";
import { sqlLiteral } from "./sqlLiteral";

const comparisons = {
  equals: "=",
  not_equals: "<>",
  greater: ">",
  less: "<",
  at_least: ">=",
  at_most: "<=",
} as const;

/** A filter written as a SQL condition. */
export const sqlCondition = (filter: QueryFilter): string => {
  const column = `${sqlIdentifier(filter.table)}.${sqlIdentifier(filter.column)}`;

  switch (filter.operator) {
    case "empty":
      return `${column} IS NULL`;
    case "not_empty":
      return `${column} IS NOT NULL`;
    case "contains":
      return isQueryInputRef(filter.value)
        ? `${column} LIKE '%' || :${snakeCase(filter.value.input)} || '%'`
        : `${column} LIKE ${sqlLiteral(`%${String(filter.value)}%`)}`;
    default:
      return `${column} ${comparisons[filter.operator]} ${
        isQueryInputRef(filter.value)
          ? `:${snakeCase(filter.value.input)}`
          : sqlLiteral(filter.value)
      }`;
  }
};
