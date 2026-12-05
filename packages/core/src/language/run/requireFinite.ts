import { RuntimeError } from "./RuntimeError";

/** Stops the program when a calculation overflows or isn't a number. */
export const requireFinite = (
  result: number,
  nodeId: string | undefined,
): number => {
  if (Number.isFinite(result)) return result;
  throw new RuntimeError("The result of this calculation is too big.", nodeId);
};
