import type { Statement } from "../dsl/Statement";
import { formatValue } from "../values/formatValue";
import type { ExecutionContext } from "./ExecutionContext";
import type { ExecutionSignal } from "./ExecutionSignal";
import { addToList } from "./addToList";
import { countStep } from "./countStep";
import { evaluateExpression } from "./evaluateExpression";
import { executeLoop } from "./executeLoop";
import { Refusal } from "./Refusal";
import { saveRow } from "./saveRow";
import { readVariable } from "./readVariable";
import { requireBoolean } from "./requireBoolean";
import { requireNumber } from "./requireNumber";
import { requireFinite } from "./requireFinite";
import { writeLog } from "./writeLog";

type RunBody = (
  statements: Statement[],
  context: ExecutionContext,
) => ExecutionSignal | undefined;

/** Runs a single block. */
export const executeStatement = (
  statement: Statement,
  context: ExecutionContext,
  runBody: RunBody,
): ExecutionSignal | undefined => {
  const { id: nodeId } = statement;
  countStep(context, nodeId);

  const evaluate = (expression: Parameters<typeof evaluateExpression>[0]) =>
    evaluateExpression(expression, context);

  switch (statement.kind) {
    case "set":
      context.variables.set(statement.name, evaluate(statement.value));
      return undefined;

    case "change": {
      const current = readVariable(statement.name, context, nodeId);
      const by = requireNumber(evaluate(statement.by), nodeId, '"change by"');

      const start = requireNumber(
        current,
        nodeId,
        `Changing "${statement.name}"`,
      );

      context.variables.set(statement.name, requireFinite(start + by, nodeId));
      return undefined;
    }

    case "if": {
      for (const branch of statement.branches) {
        if (requireBoolean(evaluate(branch.condition), nodeId, '"if"')) {
          return runBody(branch.body, context);
        }
      }

      return runBody(statement.otherwise, context);
    }

    case "repeat":
    case "repeat_while":
    case "for_each":
      return executeLoop(statement, context, runBody);
    case "add_to_list":
      addToList(statement.name, evaluate(statement.item), context, nodeId);
      return undefined;
    case "log":
      writeLog(formatValue(evaluate(statement.value)), context, nodeId);
      return undefined;
    case "return":
      return { kind: "return", value: evaluate(statement.value) };
    case "save":
      saveRow(statement, context, evaluate);
      return undefined;
    case "refuse":
      throw new Refusal(formatValue(evaluate(statement.message)), nodeId);
  }
};
