import type { Column } from "../schema/Schema";
import type { Data, Row } from "./Data";
import { cellFitsType } from "./cellFitsType";
import { describeCell } from "./describeCell";
import { tableRows } from "./tableRows";
import { typeLabels } from "./typeLabels";

/** Checks one cell against its column's rules. Returns a message if it breaks one. */
export const checkCell = (
  column: Column,
  row: Row,
  rows: Row[],
  data: Data,
): string | undefined => {
  const value = row[column.name] ?? null;

  if (value === null) {
    return column.required ? `"${column.name}" needs a value.` : undefined;
  }

  if (!cellFitsType(column, value)) {
    return `"${column.name}" must be ${typeLabels[column.type]}, not ${describeCell(value)}.`;
  }

  if (
    column.type === "link" &&
    !tableRows(data, column.table).some(({ id }) => id === value)
  ) {
    return `"${column.name}" links to ${column.table} row ${value}, which doesn't exist.`;
  }

  if (
    column.unique &&
    rows.some((other) => other.id !== row.id && other[column.name] === value)
  ) {
    return `Another row already has ${describeCell(value)} in "${column.name}", which must be unique.`;
  }

  return undefined;
};
