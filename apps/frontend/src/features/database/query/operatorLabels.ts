import type { FilterOperator } from "@mp-lb/cutaway-core";

/** How each filter operator reads in the query editor. */
export const operatorLabels: Record<FilterOperator, string> = {
  equals: "is",
  not_equals: "is not",
  greater: "is more than",
  less: "is less than",
  at_least: "is at least",
  at_most: "is at most",
  contains: "contains",
  empty: "is empty",
  not_empty: "is not empty",
};
