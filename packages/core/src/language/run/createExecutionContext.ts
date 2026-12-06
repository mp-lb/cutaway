import type { ExecutionContext } from "./ExecutionContext";
import { defaultRunLimits } from "./RunLimits";
import type { RunOptions } from "./RunOptions";

/** A fresh context for one call: no variables, no logs, no steps yet. */
export const createExecutionContext = (
  options: RunOptions,
): ExecutionContext => {
  const now = options.now ?? Date.now;

  return {
    inputs: new Map(),
    variables: new Map(),
    logs: [],
    database: options.database,
    queries: options.queries ?? [],
    changes: [],
    steps: 0,
    startedAt: now(),
    limits: { ...defaultRunLimits, ...options.limits },
    now,
    random: options.random ?? Math.random,
  };
};
