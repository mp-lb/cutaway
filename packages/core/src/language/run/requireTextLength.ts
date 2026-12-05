import type { ExecutionContext } from "./ExecutionContext";
import { RuntimeError } from "./RuntimeError";

/** Stops the program when text grows past the size limit. */
export const requireTextLength = (
  text: string,
  context: ExecutionContext,
  nodeId: string | undefined,
): string => {
  const { maxTextLength } = context.limits;
  if (text.length <= maxTextLength) return text;
  throw new RuntimeError(
    `This text is longer than ${maxTextLength.toLocaleString("en")} characters.`,
    nodeId,
  );
};
