import type { CellValue } from "../../database/data/Data";
import type { Expression, NamedExpression } from "../dsl/Expression";
import type { Value } from "../values/Value";
import { requireCell } from "./requireCell";

/** Evaluates named values into plain cell values, by name. */
export const evaluateNamed = (
  named: NamedExpression[],
  evaluate: (expression: Expression) => Value,
  nodeId: string | undefined,
  describe: (name: string) => string,
): Record<string, CellValue> =>
  Object.fromEntries(
    named.map(({ name, value }) => [
      name,
      requireCell(evaluate(value), value.id ?? nodeId, describe(name)),
    ]),
  );
