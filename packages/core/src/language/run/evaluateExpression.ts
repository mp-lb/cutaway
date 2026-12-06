import type { Expression } from "../dsl/Expression";
import type { Value } from "../values/Value";
import { describeType } from "../values/describeType";
import { formatValue } from "../values/formatValue";
import type { ExecutionContext } from "./ExecutionContext";
import { RuntimeError } from "./RuntimeError";
import { applyBinary } from "./applyBinary";
import { countStep } from "./countStep";
import { randomInteger } from "./randomInteger";
import { readColumn } from "./readColumn";
import { readListItem } from "./readListItem";
import { readVariable } from "./readVariable";
import { requireBoolean } from "./requireBoolean";
import { requireList } from "./requireList";
import { requireNumber } from "./requireNumber";
import { requireRow } from "./requireRow";
import { requireTextLength } from "./requireTextLength";
import { roundNumber } from "./roundNumber";
import { runSavedQuery } from "./runSavedQuery";
import { saveRow } from "./saveRow";

/** Works out the value of an expression. */
export const evaluateExpression = (
  expression: Expression,
  context: ExecutionContext,
): Value => {
  const { id: nodeId } = expression;
  countStep(context, nodeId);
  const evaluate = (child: Expression) => evaluateExpression(child, context);

  switch (expression.kind) {
    case "literal":
      return expression.value;
    case "empty_list":
      return [];
    case "variable":
      return readVariable(expression.name, context, nodeId);
    case "input":
      return context.inputs.get(expression.name) ?? null;
    case "binary":
      return applyBinary(expression, evaluate);
    case "not":
      return !requireBoolean(evaluate(expression.operand), nodeId, '"not"');
    case "join":
      return requireTextLength(
        expression.parts.map((part) => formatValue(evaluate(part))).join(""),
        context,
        nodeId,
      );

    case "length": {
      const value = evaluate(expression.operand);
      if (typeof value === "string" || Array.isArray(value))
        return value.length;
      throw new RuntimeError(
        `"length of" needs text or a list, but got ${describeType(value)}.`,
        nodeId,
      );
    }

    case "round":
      return roundNumber(
        requireNumber(evaluate(expression.operand), nodeId, "Rounding"),
        expression.mode,
      );
    case "random":
      return randomInteger(
        requireNumber(
          evaluate(expression.from),
          nodeId,
          "Picking a random number",
        ),
        requireNumber(
          evaluate(expression.to),
          nodeId,
          "Picking a random number",
        ),
        context.random,
      );
    case "list_item":
      return readListItem(
        requireList(evaluate(expression.list), nodeId, '"item of"'),
        requireNumber(evaluate(expression.index), nodeId, '"item of"'),
        nodeId,
      );
    case "run_query":
      return runSavedQuery(expression, context, evaluate);
    case "column":
      return readColumn(
        requireRow(
          evaluate(expression.row),
          nodeId,
          `"${expression.column} of"`,
        ),
        expression.column,
        nodeId,
      );
    case "save":
      return saveRow(expression, context, evaluate);
  }
};
