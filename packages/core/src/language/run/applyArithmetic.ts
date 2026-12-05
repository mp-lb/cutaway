import type { BinaryOperator } from "../dsl/Expression";
import type { Value } from "../values/Value";
import { describeType } from "../values/describeType";
import { RuntimeError } from "./RuntimeError";
import { requireFinite } from "./requireFinite";
import { requireNumber } from "./requireNumber";

type ArithmeticOperator = Extract<
  BinaryOperator,
  "add" | "subtract" | "multiply" | "divide" | "power" | "modulo"
>;

const calculate = (
  operator: ArithmeticOperator,
  left: number,
  right: number,
) => {
  switch (operator) {
    case "add":
      return left + right;
    case "subtract":
      return left - right;
    case "multiply":
      return left * right;
    case "divide":
      return left / right;
    case "power":
      return left ** right;
    case "modulo":
      return left % right;
  }
};

/** Applies a maths operator to two numbers. */
export const applyArithmetic = (
  operator: ArithmeticOperator,
  left: Value,
  right: Value,
  nodeId: string | undefined,
): number => {
  if (
    operator === "add" &&
    (typeof left === "string" || typeof right === "string")
  ) {
    throw new RuntimeError(
      `Can't add ${describeType(left)} and ${describeType(right)}. To combine text, use the "join" block.`,
      nodeId,
    );
  }

  const a = requireNumber(left, nodeId, "This calculation");
  const b = requireNumber(right, nodeId, "This calculation");

  if ((operator === "divide" || operator === "modulo") && b === 0) {
    throw new RuntimeError("Can't divide by zero.", nodeId);
  }

  return requireFinite(calculate(operator, a, b), nodeId);
};
