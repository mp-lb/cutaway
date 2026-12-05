import type { Value } from "./Value";

/** Compares two values. Lists are equal when their items are equal. */
export const valuesEqual = (left: Value, right: Value): boolean => {
  if (Array.isArray(left) && Array.isArray(right)) {
    return (
      left.length === right.length &&
      left.every((item, index) => valuesEqual(item, right[index] ?? null))
    );
  }

  return left === right;
};
