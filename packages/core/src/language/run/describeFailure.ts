import { Refusal } from "./Refusal";
import type { RunFailure } from "./RunResult";
import { RuntimeError } from "./RuntimeError";

/** Turns anything thrown while running into a failure to show the caller. */
export const describeFailure = (error: unknown): RunFailure => {
  if (error instanceof Refusal) {
    return { message: error.message, nodeId: error.nodeId, refused: true };
  }

  if (error instanceof RuntimeError) {
    return { message: error.message, nodeId: error.nodeId };
  }

  // Anything else is a bug or an engine limit (such as a very deep list).
  // Report it rather than letting it escape into the page.
  const detail = error instanceof Error ? error.message : String(error);

  return { message: `Something went wrong while running: ${detail}` };
};
