import type { Value } from "./Value";

/** Formats a value for logs and results. Text inside lists is quoted. */
export const formatValue = (value: Value): string => {
  if (typeof value === "string") return value;
  return JSON.stringify(value);
};
