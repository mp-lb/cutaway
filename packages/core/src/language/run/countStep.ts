import type { ExecutionContext } from "./ExecutionContext";
import { RuntimeError } from "./RuntimeError";

/** Counts one unit of work and stops the program if it has run too long. */
export const countStep = (
  context: ExecutionContext,
  nodeId: string | undefined,
) => {
  context.steps += 1;
  const { maxSteps, maxMilliseconds } = context.limits;

  if (context.steps > maxSteps) {
    throw new RuntimeError(
      `Stopped after ${maxSteps.toLocaleString("en")} steps. Is there a loop that never ends?`,
      nodeId,
    );
  }

  if (
    context.steps % 1_000 === 0 &&
    context.now() - context.startedAt > maxMilliseconds
  ) {
    throw new RuntimeError(
      `Stopped after ${maxMilliseconds / 1_000} seconds. Is there a loop that never ends?`,
      nodeId,
    );
  }
};
