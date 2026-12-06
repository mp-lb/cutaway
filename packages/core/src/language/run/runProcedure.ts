import type { Program } from "../dsl/Program";
import type { ExecutionContext } from "./ExecutionContext";
import type { RunOptions } from "./RunOptions";
import type { RunResult } from "./RunResult";
import { RuntimeError } from "./RuntimeError";
import { bindInputs } from "./bindInputs";
import { createExecutionContext } from "./createExecutionContext";
import { describeFailure } from "./describeFailure";
import { executeStatements } from "./executeStatements";

/**
 * Calls one procedure of a DSL program. Inputs are checked against their
 * declared types first. Never throws: problems come back as a failed result.
 *
 * A call is all or nothing: the changed database comes back only when the
 * call finishes. If it refuses or fails, the caller's database is untouched.
 */
export const runProcedure = (
  program: Program,
  procedureName: string,
  args: Readonly<Record<string, unknown>>,
  options: RunOptions = {},
): RunResult => {
  let context: ExecutionContext | undefined;

  try {
    context = createExecutionContext(options);

    const procedure = program.procedures.find(
      ({ name }) => name === procedureName,
    );

    if (!procedure) {
      throw new RuntimeError(
        `There's no procedure called "${procedureName}".`,
        undefined,
      );
    }

    bindInputs(procedure, args, context);

    const signal = executeStatements(procedure.body, context);

    return {
      ok: true,
      value: signal ? signal.value : null,
      ...(context.database ? { database: context.database } : {}),
      changes: context.changes,
      logs: context.logs,
      steps: context.steps,
    };
  } catch (error) {
    return {
      ok: false,
      error: describeFailure(error),
      logs: context?.logs ?? [],
      steps: context?.steps ?? 0,
    };
  }
};
