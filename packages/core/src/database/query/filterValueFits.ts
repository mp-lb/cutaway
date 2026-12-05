import type { CellValue } from "../data/Data";
import type { QueryColumnType } from "./QueryColumnType";

/** Whether a filter value has the right type to compare with a column. */
export const filterValueFits = (
  type: QueryColumnType,
  value: CellValue,
): boolean => {
  switch (type) {
    case "id":
    case "number":
    case "link":
      return typeof value === "number" && Number.isFinite(value);
    case "text":
      return typeof value === "string";
    case "boolean":
      return typeof value === "boolean";
  }
};
