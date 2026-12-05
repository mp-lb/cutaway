import type { ChangeResult } from "../data/ChangeResult";
import type { Database } from "../data/Data";
import { findDataProblems } from "../data/findDataProblems";
import { checkSchema } from "../schema/checkSchema";

/**
 * Accepts a changed database only if the schema is valid and every existing
 * row still obeys it, like a real database refusing an ALTER TABLE.
 */
export const commitSchemaChange = (next: Database): ChangeResult => {
  const [schemaProblem] = checkSchema(next.schema);

  if (schemaProblem) {
    return {
      ok: false,
      error: { message: schemaProblem.message, column: schemaProblem.column },
    };
  }

  const [dataProblem] = findDataProblems(next);

  if (dataProblem) {
    return {
      ok: false,
      error: {
        message: `Existing data doesn't fit: ${dataProblem.table} row ${dataProblem.id}: ${dataProblem.message}`,
        column: dataProblem.column,
      },
    };
  }

  return { ok: true, database: next, effects: [] };
};
