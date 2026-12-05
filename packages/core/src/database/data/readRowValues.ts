import type { Table } from "../schema/Schema";
import type { CellValue } from "./Data";
import type { ChangeFailure } from "./ChangeResult";

type RowValues =
  | { ok: true; values: Record<string, CellValue> }
  | { ok: false; error: ChangeFailure };

const isCellValue = (value: unknown): value is CellValue =>
  value === null ||
  typeof value === "number" ||
  typeof value === "string" ||
  typeof value === "boolean";

/**
 * Reads untrusted values for a row: only the table's columns, never `id`, and
 * only plain values. Type and rule checks happen afterwards.
 */
export const readRowValues = (
  table: Table,
  values: Readonly<Record<string, unknown>>,
): RowValues => {
  const result: Record<string, CellValue> = {};

  for (const [name, value] of Object.entries(values)) {
    if (name === "id") {
      return {
        ok: false,
        error: { message: "Ids are set automatically.", column: "id" },
      };
    }

    if (!table.columns.some((column) => column.name === name)) {
      return {
        ok: false,
        error: {
          message: `${table.name} has no column called "${name}".`,
          column: name,
        },
      };
    }

    if (value !== undefined && !isCellValue(value)) {
      return {
        ok: false,
        error: {
          message: `"${name}" can't hold that kind of value.`,
          column: name,
        },
      };
    }

    if (value !== undefined) result[name] = value;
  }

  return { ok: true, values: result };
};
