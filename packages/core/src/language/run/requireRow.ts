import type { Value, ValueRow } from "../values/Value";
import { describeType } from "../values/describeType";
import { isValueRow } from "../values/isValueRow";
import { RuntimeError } from "./RuntimeError";

/** Checks a value is a row before reading its columns. */
export const requireRow = (
  value: Value,
  nodeId: string | undefined,
  purpose: string,
): ValueRow => {
  if (isValueRow(value)) return value;

  throw new RuntimeError(
    `${purpose} needs a row, but got ${describeType(value)}.`,
    nodeId,
  );
};
