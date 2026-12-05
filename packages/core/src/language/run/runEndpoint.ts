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
 * Calls one endpoint of a DSL program. Inputs are checked against their
 * declared types first. Never throws: problems come back as a failed result.
 */
export const runEndpoint = (
  program: Program,
  endpointName: string,
  args: Readonly<Record<string, unknown>>,
  options: RunOptions = {},
): RunResult => {
  let context: ExecutionContext | undefined;

  try {
    context = createExecutionContext(options);

    const endpoint = program.endpoints.find(
      ({ name }) => name === endpointName,
    );

    if (!endpoint) {
      throw new RuntimeError(
        `There's no endpoint called "${endpointName}".`,
        undefined,
      );
    }

    bindInputs(endpoint, args, context);

    const signal = executeStatements(endpoint.body, context);

    return {
      ok: true,
      value: signal ? signal.value : null,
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
