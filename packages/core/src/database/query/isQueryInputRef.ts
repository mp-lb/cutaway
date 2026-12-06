import type { FilterValue, QueryInputRef } from "./Query";

/** Whether a filter compares with an input rather than a fixed value. */
export const isQueryInputRef = (value: FilterValue): value is QueryInputRef =>
  typeof value === "object" && value !== null;
