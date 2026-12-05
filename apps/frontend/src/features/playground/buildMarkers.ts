import type { CompileResult, RunResult } from "@mp-lb/cutaway-core";

/** Warning text per block, from compile problems and the last run's error. */
export const buildMarkers = (
  compiled: CompileResult,
  result: RunResult | undefined,
): Map<string, string> => {
  const markers = new Map<string, string>();

  for (const { nodeId, message } of compiled.problems) {
    if (!nodeId) continue;

    const existing = markers.get(nodeId);

    markers.set(nodeId, existing ? `${existing}\n${message}` : message);
  }

  if (result && !result.ok && result.error.nodeId) {
    markers.set(result.error.nodeId, result.error.message);
  }

  return markers;
};
