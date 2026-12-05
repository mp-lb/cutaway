import type { Value } from "../values/Value";
import type { ExecutionContext } from "./ExecutionContext";
import { RuntimeError } from "./RuntimeError";
import { copyValue } from "./copyValue";
import { readVariable } from "./readVariable";
import { requireList } from "./requireList";

/**
 * Adds an item to the list in a variable. Lists are copied as they go in, so
 * a list can never end up inside itself.
 */
export const addToList = (
  name: string,
  item: Value,
  context: ExecutionContext,
  blockId: string,
) => {
  const list = requireList(
    readVariable(name, context, blockId),
    blockId,
    `Adding to "${name}"`,
  );

  const { maxListLength } = context.limits;

  if (list.length >= maxListLength) {
    throw new RuntimeError(
      `The list "${name}" can't hold more than ${maxListLength.toLocaleString("en")} items.`,
      blockId,
    );
  }

  list.push(copyValue(item, context, blockId));
};
