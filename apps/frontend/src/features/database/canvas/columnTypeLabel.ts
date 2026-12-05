import type { Column } from "@mp-lb/cutaway-core";

/** The short type name shown beside a column. */
export const columnTypeLabel = (column: Column): string => {
  if (column.type === "link") return `→ ${column.table}`;
  if (column.type === "boolean") return "true/false";

  return column.type;
};
