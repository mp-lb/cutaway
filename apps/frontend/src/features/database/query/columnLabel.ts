import type { ColumnRef } from "@mp-lb/cutaway-core";

/** A column with its table, for people to read: "cake items › price". */
export const columnLabel = ({ table, column }: ColumnRef): string =>
  `${table} › ${column}`;
