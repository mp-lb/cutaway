import type { FilterOperator } from "./Query";
import type { QueryColumnType } from "./QueryColumnType";

const comparisons: FilterOperator[] = [
  "equals",
  "not_equals",
  "greater",
  "less",
  "at_least",
  "at_most",
];

const emptiness: FilterOperator[] = ["empty", "not_empty"];

/** The filter operators that make sense for a column type. */
export const filterOperatorsFor = (type: QueryColumnType): FilterOperator[] => {
  switch (type) {
    case "id":
      return comparisons;
    case "number":
    case "link":
      return [...comparisons, ...emptiness];
    case "text":
      return ["equals", "not_equals", "contains", ...emptiness];
    case "boolean":
      return ["equals", "not_equals", ...emptiness];
  }
};
