import type { Outcome } from "../state/DatabaseEditorState";

/** Tables touched by the last change, or holding the rows that blocked it. */
export const highlightedTables = (
  outcome: Outcome | undefined,
): Set<string> => {
  if (!outcome) return new Set();

  const refs =
    outcome.kind === "error"
      ? (outcome.error.blockedBy ?? [])
      : outcome.effects;

  return new Set(refs.map(({ table }) => table));
};
