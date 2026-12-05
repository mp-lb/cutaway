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
  nodeId: string | undefined,
) => {
  const list = requireList(
    readVariable(name, context, nodeId),
    nodeId,
    `Adding to "${name}"`,
  );

  const { maxListLength } = context.limits;

  if (list.length >= maxListLength) {
    throw new RuntimeError(
      `The list "${name}" can't hold more than ${maxListLength.toLocaleString("en")} items.`,
      nodeId,
    );
  }

  list.push(copyValue(item, context, nodeId));
};
