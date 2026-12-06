import type { Value, ValueRow } from "./Value";

/** Whether a value is a row (a record of column values), not a list. */
export const isValueRow = (value: Value): value is ValueRow =>
  typeof value === "object" && value !== null && !Array.isArray(value);
