import type { RunLimits } from "./RunLimits";

export type RunOptions = {
  limits?: Partial<RunLimits>;
  /** Clock and randomness can be replaced, so runs are repeatable in tests. */
  now?: () => number;
  random?: () => number;
};
