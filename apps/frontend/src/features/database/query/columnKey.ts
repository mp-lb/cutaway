import type { ColumnRef } from "@mp-lb/cutaway-core";

/** A column as `table.column`, for labels and select values. */
export const columnKey = ({ table, column }: ColumnRef): string =>
  `${table}.${column}`;
