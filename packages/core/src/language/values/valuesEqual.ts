import type { Value } from "./Value";
import { isValueRow } from "./isValueRow";

/**
 * Compares two values. Lists are equal when their items are equal, and rows
 * when they have the same columns with equal values.
 */
export const valuesEqual = (left: Value, right: Value): boolean => {
  if (Array.isArray(left) && Array.isArray(right)) {
    return (
      left.length === right.length &&
      left.every((item, index) => valuesEqual(item, right[index] ?? null))
    );
  }

  if (isValueRow(left) && isValueRow(right)) {
    const columns = Object.keys(left);

    return (
      columns.length === Object.keys(right).length &&
      columns.every(
        (column) =>
          column in right &&
          valuesEqual(left[column] ?? null, right[column] ?? null),
      )
    );
  }

  return left === right;
};
