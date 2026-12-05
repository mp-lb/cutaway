import type { Outcome } from "../state/DatabaseEditorState";

/** Keys like "orders#3" for rows the last change touched or that blocked it. */
export const highlightedRows = (outcome: Outcome | undefined): Set<string> => {
  if (!outcome) return new Set();

  const refs =
    outcome.kind === "error"
      ? (outcome.error.blockedBy ?? [])
      : outcome.effects;

  return new Set(refs.map(({ table, id }) => `${table}#${id}`));
};
