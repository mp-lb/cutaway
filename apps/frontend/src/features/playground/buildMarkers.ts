import type { Program, RunResult } from "@mp-lb/cutaway-core";

/** Warning text per block, from compile problems and the last run's error. */
export const buildMarkers = (
  program: Program,
  result: RunResult | undefined,
): Map<string, string> => {
  const markers = new Map<string, string>();

  for (const { blockId, message } of program.problems) {
    const existing = markers.get(blockId);

    markers.set(blockId, existing ? `${existing}\n${message}` : message);
  }

  if (result && !result.ok && result.error.blockId) {
    markers.set(result.error.blockId, result.error.message);
  }

  return markers;
};
