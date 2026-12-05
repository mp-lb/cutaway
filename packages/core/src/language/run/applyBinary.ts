import type { Expression } from "../program/Expression";
import type { Value } from "../values/Value";
import { applyArithmetic } from "./applyArithmetic";
import { applyComparison } from "./applyComparison";
import { requireBoolean } from "./requireBoolean";

type BinaryExpression = Extract<Expression, { kind: "binary" }>;

/**
 * Evaluates a two-sided expression. "and" and "or" stop early once the answer
 * is known, like most programming languages.
 */
export const applyBinary = (
  expression: BinaryExpression,
  evaluate: (expression: Expression) => Value,
): Value => {
  const { operator, blockId } = expression;

  if (operator === "and" || operator === "or") {
    const purpose = `"${operator}"`;
    const left = requireBoolean(evaluate(expression.left), blockId, purpose);
    if (operator === "and" ? !left : left) return left;
    return requireBoolean(evaluate(expression.right), blockId, purpose);
  }

  const left = evaluate(expression.left);
  const right = evaluate(expression.right);

  switch (operator) {
    case "equal":
    case "not_equal":
    case "less":
    case "less_or_equal":
    case "greater":
    case "greater_or_equal":
      return applyComparison(operator, left, right, blockId);
    default:
      return applyArithmetic(operator, left, right, blockId);
  }
};
