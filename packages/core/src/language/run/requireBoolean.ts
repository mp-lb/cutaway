import type { Value } from "../values/Value";
import { describeType } from "../values/describeType";
import { RuntimeError } from "./RuntimeError";

/** Checks a value is true or false, explaining the problem if it isn't. */
export const requireBoolean = (
  value: Value,
  nodeId: string | undefined,
  purpose: string,
): boolean => {
  if (typeof value === "boolean") return value;
  throw new RuntimeError(
    `${purpose} needs true or false, but got ${describeType(value)}.`,
    nodeId,
  );
};
