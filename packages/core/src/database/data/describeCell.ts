import type { CellValue } from "./Data";

/** A cell value as it reads in a message: text is quoted. */
export const describeCell = (value: CellValue): string =>
  typeof value === "string" ? `"${value}"` : String(value);
