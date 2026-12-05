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

/**
 * The filter operators that make sense for a column type. Ids can be empty
 * too: a left-joined table has no id where nothing matched.
 */
export const filterOperatorsFor = (type: QueryColumnType): FilterOperator[] => {
  switch (type) {
    case "id":
    case "number":
    case "link":
      return [...comparisons, ...emptiness];
    case "text":
      return ["equals", "not_equals", "contains", ...emptiness];
    case "boolean":
      return ["equals", "not_equals", ...emptiness];
  }
};
