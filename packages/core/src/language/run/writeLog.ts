import type { ExecutionContext } from "./ExecutionContext";

/** Adds a line to the log, ignoring lines beyond the log limit. */
export const writeLog = (
  text: string,
  context: ExecutionContext,
  nodeId: string | undefined,
) => {
  const { maxLogEntries } = context.limits;

  if (context.logs.length < maxLogEntries) {
    context.logs.push({ nodeId, text });
  } else if (context.logs.length === maxLogEntries) {
    context.logs.push({
      nodeId,
      text: `(Log limit of ${maxLogEntries} lines reached; later lines are hidden.)`,
    });
  }
};
