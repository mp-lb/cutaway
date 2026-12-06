import type { Value, ValueRow } from "../values/Value";
import { RuntimeError } from "./RuntimeError";

/** One column's value from a row, or an error naming the columns it does have. */
export const readColumn = (
  row: ValueRow,
  column: string,
  nodeId: string | undefined,
): Value => {
  if (column in row) return row[column] ?? null;

  throw new RuntimeError(
    `This row has no column "${column}". It has ${Object.keys(row)
      .map((name) => `"${name}"`)
      .join(", ")}.`,
    nodeId,
  );
};
