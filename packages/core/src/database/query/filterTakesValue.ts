import type { FilterOperator } from "./Query";

/** Whether a filter operator compares with a value. */
export const filterTakesValue = (operator: FilterOperator): boolean =>
  operator !== "empty" && operator !== "not_empty";
