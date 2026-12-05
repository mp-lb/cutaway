import type { CellValue } from "../data/Data";

/** A value written as a SQL literal. */
export const sqlLiteral = (value: CellValue): string =>
  value === null
    ? "NULL"
    : typeof value === "string"
      ? `'${value.replaceAll("'", "''")}'`
      : typeof value === "boolean"
        ? value
          ? "TRUE"
          : "FALSE"
        : String(value);
