import type { RoundMode } from "../program/Expression";

/** Rounds a number to a whole number. */
export const roundNumber = (value: number, mode: RoundMode): number => {
  if (mode === "round_up") return Math.ceil(value);
  if (mode === "round_down") return Math.floor(value);
  return Math.round(value);
};
