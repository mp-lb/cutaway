import type { RowRef } from "./RowRef";

/** A string key for a row, for sets and maps. */
export const rowKey = ({ table, id }: RowRef): string => `${table}#${id}`;
