/** Limits that stop a runaway program before it can freeze the browser. */
export type RunLimits = {
  /** Every block run, loop pass and list item copied counts as a step. */
  maxSteps: number;
  maxMilliseconds: number;
  maxTextLength: number;
  maxListLength: number;
  maxLogEntries: number;
};

export const defaultRunLimits: RunLimits = {
  maxSteps: 200_000,
  maxMilliseconds: 2_000,
  maxTextLength: 100_000,
  maxListLength: 10_000,
  maxLogEntries: 500,
};
