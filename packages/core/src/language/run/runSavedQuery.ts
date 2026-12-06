import { runQuery } from "../../database/query/runQuery";
import type { Expression } from "../dsl/Expression";
import type { Value, ValueRow } from "../values/Value";
import type { ExecutionContext } from "./ExecutionContext";
import { RuntimeError } from "./RuntimeError";
import { countStep } from "./countStep";
import { evaluateNamed } from "./evaluateNamed";
import { requireDatabase } from "./requireDatabase";

type RunQueryExpression = Extract<Expression, { kind: "run_query" }>;

/**
 * Runs a saved query and gives its rows. Columns of the starting table keep
 * their names; columns from joined tables are named `table.column`.
 */
export const runSavedQuery = (
  expression: RunQueryExpression,
  context: ExecutionContext,
  evaluate: (expression: Expression) => Value,
): ValueRow[] => {
  const { id: nodeId } = expression;
  const database = requireDatabase(context, nodeId);
  const saved = context.queries.find(({ name }) => name === expression.query);

  if (!saved) {
    throw new RuntimeError(
      `There's no saved query called "${expression.query}". Add it on the Database page.`,
      nodeId,
    );
  }

  const args = evaluateNamed(
    expression.inputs,
    evaluate,
    nodeId,
    (name) => `Input "${name}"`,
  );

  const outcome = runQuery(database, saved.query, args);

  if (!outcome.ok) {
    throw new RuntimeError(
      `Query "${saved.name}": ${outcome.problems[0]?.message ?? "it can't run."}`,
      nodeId,
    );
  }

  const keys = outcome.result.columns.map(({ table, column }) =>
    table === saved.query.from ? column : `${table}.${column}`,
  );

  return outcome.result.rows.map((cells) => {
    countStep(context, nodeId);

    return Object.fromEntries(
      keys.map((key, index) => [key, cells[index] ?? null]),
    );
  });
};
