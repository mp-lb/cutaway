import type { Value } from "../values/Value";
import type { ExecutionContext } from "./ExecutionContext";
import { RuntimeError } from "./RuntimeError";

/** Reads a variable, explaining the problem if it hasn't been set yet. */
export const readVariable = (
  name: string,
  context: ExecutionContext,
  nodeId: string | undefined,
): Value => {
  const value = context.variables.get(name);
  if (value !== undefined) return value;
  throw new RuntimeError(
    `The variable "${name}" doesn't have a value yet. Set it first.`,
    nodeId,
  );
};
