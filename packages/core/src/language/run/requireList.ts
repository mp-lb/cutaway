import type { Value } from "../values/Value";
import { describeType } from "../values/describeType";
import { RuntimeError } from "./RuntimeError";

/** Checks a value is a list, explaining the problem if it isn't. */
export const requireList = (
  value: Value,
  nodeId: string | undefined,
  purpose: string,
): Value[] => {
  if (Array.isArray(value)) return value;
  throw new RuntimeError(
    `${purpose} needs a list, but got ${describeType(value)}.`,
    nodeId,
  );
};
