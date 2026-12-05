import type { Expression } from "../program/Expression";
import type { Value } from "../values/Value";
import { describeType } from "../values/describeType";
import { formatValue } from "../values/formatValue";
import type { ExecutionContext } from "./ExecutionContext";
import { RuntimeError } from "./RuntimeError";
import { applyBinary } from "./applyBinary";
import { countStep } from "./countStep";
import { randomInteger } from "./randomInteger";
import { readListItem } from "./readListItem";
import { readVariable } from "./readVariable";
import { requireBoolean } from "./requireBoolean";
import { requireList } from "./requireList";
import { requireNumber } from "./requireNumber";
import { requireTextLength } from "./requireTextLength";
import { roundNumber } from "./roundNumber";

/** Works out the value of an expression. */
export const evaluateExpression = (
  expression: Expression,
  context: ExecutionContext,
): Value => {
  const { blockId } = expression;
  countStep(context, blockId);
  const evaluate = (child: Expression) => evaluateExpression(child, context);

  switch (expression.kind) {
    case "literal":
      return expression.value;
    case "empty_list":
      return [];
    case "variable":
      return readVariable(expression.name, context, blockId);
    case "input":
      return context.inputs.get(expression.name) ?? null;
    case "binary":
      return applyBinary(expression, evaluate);
    case "not":
      return !requireBoolean(evaluate(expression.operand), blockId, '"not"');
    case "join":
      return requireTextLength(
        expression.parts.map((part) => formatValue(evaluate(part))).join(""),
        context,
        blockId,
      );

    case "length": {
      const value = evaluate(expression.operand);
      if (typeof value === "string" || Array.isArray(value))
        return value.length;
      throw new RuntimeError(
        `"length of" needs text or a list, but got ${describeType(value)}.`,
        blockId,
      );
    }

    case "round":
      return roundNumber(
        requireNumber(evaluate(expression.operand), blockId, "Rounding"),
        expression.mode,
      );
    case "random":
      return randomInteger(
        requireNumber(
          evaluate(expression.from),
          blockId,
          "Picking a random number",
        ),
        requireNumber(
          evaluate(expression.to),
          blockId,
          "Picking a random number",
        ),
        context.random,
      );
    case "list_item":
      return readListItem(
        requireList(evaluate(expression.list), blockId, '"item of"'),
        requireNumber(evaluate(expression.index), blockId, '"item of"'),
        blockId,
      );
  }
};
