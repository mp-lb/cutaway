import type { Value } from "./Value";

/** A beginner-friendly name for a value's type, used in error messages. */
export const describeType = (value: Value): string => {
  if (value === null) return "nothing";
  if (Array.isArray(value)) return "a list";
  if (typeof value === "number") return "a number";
  if (typeof value === "string") return "text";
  return "true/false";
};
