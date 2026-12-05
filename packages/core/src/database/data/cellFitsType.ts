import type { Column } from "../schema/Schema";
import type { CellValue } from "./Data";

/** Whether a non-empty value has the right type for a column. */
export const cellFitsType = (column: Column, value: CellValue): boolean => {
  switch (column.type) {
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "text":
      return typeof value === "string";
    case "boolean":
      return typeof value === "boolean";
    case "link":
      return typeof value === "number" && Number.isInteger(value);
  }
};
