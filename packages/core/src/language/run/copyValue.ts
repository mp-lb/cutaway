import type { Value } from "../values/Value";
import type { ExecutionContext } from "./ExecutionContext";
import { countStep } from "./countStep";

/**
 * Deep-copies a value. Each list item copied counts as a step, so repeatedly
 * nesting a list inside itself hits the step limit instead of eating memory.
 */
export const copyValue = (
  value: Value,
  context: ExecutionContext,
  nodeId: string | undefined,
): Value => {
  if (!Array.isArray(value)) return value;
  return value.map((item) => {
    countStep(context, nodeId);
    return copyValue(item, context, nodeId);
  });
};
