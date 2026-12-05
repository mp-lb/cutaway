import { findTable, tableRows, type Database } from "@mp-lb/cutaway-core";

/**
 * A short human label for a row, like "3 · Ada Lovelace": its id plus its
 * first text value, so links are easy to read.
 */
export const rowLabel = (
  database: Database,
  table: string,
  id: number,
): string => {
  const row = tableRows(database.data, table).find((found) => found.id === id);

  const textColumn = findTable(database.schema, table)?.columns.find(
    ({ type }) => type === "text",
  );

  const text = textColumn && row ? row[textColumn.name] : undefined;

  return typeof text === "string" && text !== ""
    ? `${id} · ${text}`
    : String(id);
};
