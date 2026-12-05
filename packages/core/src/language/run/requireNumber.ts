import type { Value } from "../values/Value";
import { describeType } from "../values/describeType";
import { RuntimeError } from "./RuntimeError";

/** Checks a value is a number, explaining the problem if it isn't. */
export const requireNumber = (
  value: Value,
  nodeId: string | undefined,
  purpose: string,
): number => {
  if (typeof value === "number") return value;
  throw new RuntimeError(
    `${purpose} needs a number, but got ${describeType(value)}.`,
    nodeId,
  );
};
