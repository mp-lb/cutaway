import type { BinaryOperator } from "../dsl/Expression";
import type { Value } from "../values/Value";
import { describeType } from "../values/describeType";
import { valuesEqual } from "../values/valuesEqual";
import { RuntimeError } from "./RuntimeError";

type ComparisonOperator = Extract<
  BinaryOperator,
  | "equal"
  | "not_equal"
  | "less"
  | "less_or_equal"
  | "greater"
  | "greater_or_equal"
>;

const order = (left: number | string, right: number | string) =>
  left < right ? -1 : left > right ? 1 : 0;

/**
 * Compares two values. Any values can be checked for equality; ordering only
 * works between two numbers or two pieces of text.
 */
export const applyComparison = (
  operator: ComparisonOperator,
  left: Value,
  right: Value,
  nodeId: string | undefined,
): boolean => {
  if (operator === "equal") return valuesEqual(left, right);
  if (operator === "not_equal") return !valuesEqual(left, right);

  const comparable =
    (typeof left === "number" && typeof right === "number") ||
    (typeof left === "string" && typeof right === "string");

  if (!comparable) {
    throw new RuntimeError(
      `Can't compare ${describeType(left)} with ${describeType(right)}.`,
      nodeId,
    );
  }

  const result = order(left, right);

  switch (operator) {
    case "less":
      return result < 0;
    case "less_or_equal":
      return result <= 0;
    case "greater":
      return result > 0;
    case "greater_or_equal":
      return result >= 0;
  }
};
