import { tableRows } from "../../database/data/tableRows";
import { upsertRow } from "../../database/data/upsertRow";
import type { Expression, NamedExpression } from "../dsl/Expression";
import type { Value, ValueRow } from "../values/Value";
import type { ExecutionContext } from "./ExecutionContext";
import { RuntimeError } from "./RuntimeError";
import { evaluateNamed } from "./evaluateNamed";
import { requireDatabase } from "./requireDatabase";

type Save = { id?: string; table: string; values: NamedExpression[] };

/**
 * Saves a row (adding it, or changing it when an id is given) and gives the
 * row as it was saved. The database's rules still apply: a save that breaks
 * one stops the call with the database's message.
 */
export const saveRow = (
  save: Save,
  context: ExecutionContext,
  evaluate: (expression: Expression) => Value,
): ValueRow => {
  const { id: nodeId, table } = save;
  const database = requireDatabase(context, nodeId);

  const values = evaluateNamed(
    save.values,
    evaluate,
    nodeId,
    (name) => `Saving "${name}"`,
  );

  const result = upsertRow(database, table, values);

  if (!result.ok) {
    throw new RuntimeError(
      `Couldn't save to ${table}: ${result.error.message}`,
      nodeId,
    );
  }

  context.database = result.database;
  context.changes.push(...result.effects);

  const savedId = result.effects[0]?.id;

  const row = tableRows(result.database.data, table).find(
    ({ id }) => id === savedId,
  );

  return { ...row };
};
