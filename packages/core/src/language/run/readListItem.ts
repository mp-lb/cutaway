import type { Value } from "../values/Value";
import { RuntimeError } from "./RuntimeError";

/** Reads the item at a 1-based position, explaining positions that don't exist. */
export const readListItem = (
  list: Value[],
  position: number,
  nodeId: string | undefined,
): Value => {
  if (Number.isInteger(position) && position >= 1 && position <= list.length) {
    return list[position - 1] ?? null;
  }

  const size = list.length === 1 ? "1 item" : `${list.length} items`;
  throw new RuntimeError(
    `There's no item ${position} in a list of ${size}. The first item is item 1.`,
    nodeId,
  );
};
