import type { Value } from "./Value";

/**
 * Turns text typed into a form field into a value: numbers and true/false are
 * recognised, everything else stays text.
 */
export const parseInputText = (text: string): Value => {
  const trimmed = text.trim();
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (trimmed !== "" && Number.isFinite(Number(trimmed)))
    return Number(trimmed);
  return text;
};
