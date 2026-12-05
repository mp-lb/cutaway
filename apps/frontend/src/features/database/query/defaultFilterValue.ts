import type { CellValue, QueryColumnType } from "@mp-lb/cutaway-core";

/** The value a new filter starts with for a column type. */
export const defaultFilterValue = (type: QueryColumnType): CellValue => {
  switch (type) {
    case "text":
      return "";
    case "boolean":
      return true;
    default:
      return 1;
  }
};
