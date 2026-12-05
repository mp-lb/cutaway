import type { Statement } from "../program/Statement";
import type { ExecutionContext } from "./ExecutionContext";
import type { ExecutionSignal } from "./ExecutionSignal";
import { executeStatement } from "./executeStatement";

/** Runs a stack of blocks in order, stopping early at a "return". */
export const executeStatements = (
  statements: Statement[],
  context: ExecutionContext,
): ExecutionSignal | undefined => {
  for (const statement of statements) {
    const signal = executeStatement(statement, context, executeStatements);
    if (signal) return signal;
  }

  return undefined;
};
