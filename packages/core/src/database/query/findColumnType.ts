import type { Schema } from "../schema/Schema";
import { findTable } from "../schema/findTable";
import type { ColumnRef } from "./Query";
import type { QueryColumnType } from "./QueryColumnType";

/** The type of a column in a query, or undefined if there's no such column. */
export const findColumnType = (
  schema: Schema,
  { table, column }: ColumnRef,
): QueryColumnType | undefined => {
  const found = findTable(schema, table);

  if (!found) return undefined;
  if (column === "id") return "id";

  return found.columns.find(({ name }) => name === column)?.type;
};
