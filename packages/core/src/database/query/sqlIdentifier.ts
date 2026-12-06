import { snakeCase } from "./snakeCase";

const reserved = new Set([
  "all",
  "and",
  "as",
  "by",
  "case",
  "check",
  "column",
  "default",
  "desc",
  "distinct",
  "from",
  "group",
  "having",
  "in",
  "index",
  "is",
  "join",
  "key",
  "left",
  "like",
  "limit",
  "not",
  "null",
  "offset",
  "on",
  "or",
  "order",
  "primary",
  "references",
  "select",
  "table",
  "to",
  "union",
  "user",
  "values",
  "where",
]);

/**
 * A table or column name for SQL, in code style ("cake items" → cake_items),
 * quoted when it's a reserved word.
 */
export const sqlIdentifier = (name: string): string => {
  const code = snakeCase(name);

  return reserved.has(code) ? `"${code}"` : code;
};
