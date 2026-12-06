import type { CellValue } from "../../database/data/Data";
import type { Value } from "../values/Value";
import { describeType } from "../values/describeType";
import { RuntimeError } from "./RuntimeError";

/** A value that fits in a database cell: a number, text, true/false or empty. */
export const requireCell = (
  value: Value,
  nodeId: string | undefined,
  purpose: string,
): CellValue => {
  if (typeof value !== "object" || value === null) return value;

  throw new RuntimeError(
    `${purpose} needs a number, text, true/false or empty, but got ${describeType(value)}.`,
    nodeId,
  );
};
