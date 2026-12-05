import type { Program } from "../program/Program";
import type { Value } from "../values/Value";
import type { ExecutionContext } from "./ExecutionContext";
import type { RunLimits } from "./RunLimits";
import type { RunFailure, RunResult } from "./RunResult";
import { RuntimeError } from "./RuntimeError";
import { defaultRunLimits } from "./RunLimits";
import { executeStatements } from "./executeStatements";

export type RunOptions = {
  limits?: Partial<RunLimits>;
  now?: () => number;
  random?: () => number;
};

const describeFailure = (error: unknown): RunFailure => {
  if (error instanceof RuntimeError) {
    return { message: error.message, blockId: error.blockId };
  }

  // Anything else is a bug or an engine limit (such as a very deep list).
  // Report it rather than letting it escape into the page.
  const detail = error instanceof Error ? error.message : String(error);
  return { message: `Something went wrong while running: ${detail}` };
};

/**
 * Calls one endpoint with the given inputs. Never throws: problems come back
 * as a failed result.
 */
export const runEndpoint = (
  program: Program,
  endpointName: string,
  args: Record<string, Value>,
  options: RunOptions = {},
): RunResult => {
  const now = options.now ?? Date.now;

  const context: ExecutionContext = {
    inputs: new Map(),
    variables: new Map(),
    logs: [],
    steps: 0,
    startedAt: now(),
    limits: { ...defaultRunLimits, ...options.limits },
    now,
    random: options.random ?? Math.random,
  };

  const finish = (
    outcome: { ok: true; value: Value } | { ok: false; error: RunFailure },
  ) => ({ ...outcome, logs: context.logs, steps: context.steps }) as RunResult;

  const endpoint = program.endpoints.find(({ name }) => name === endpointName);

  if (!endpoint) {
    return finish({
      ok: false,
      error: { message: `There's no endpoint called "${endpointName}".` },
    });
  }

  const missing = endpoint.inputs.filter((input) => !(input in args));

  if (missing.length > 0) {
    return finish({
      ok: false,
      error: {
        message: `Missing input: ${missing.join(", ")}.`,
        blockId: endpoint.blockId,
      },
    });
  }

  for (const input of endpoint.inputs)
    context.inputs.set(input, args[input] ?? null);

  try {
    const signal = executeStatements(endpoint.body, context);
    return finish({ ok: true, value: signal ? signal.value : null });
  } catch (error) {
    return finish({ ok: false, error: describeFailure(error) });
  }
};
