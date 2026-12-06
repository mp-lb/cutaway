import type { Value } from "../values/Value";
import type { LogEntry } from "./LogEntry";
import type { RunLimits } from "./RunLimits";

/** Everything one call of a procedure reads and changes while it runs. */
export type ExecutionContext = {
  inputs: Map<string, Value>;
  /** Variables start empty for every call. Use the database to keep data. */
  variables: Map<string, Value>;
  logs: LogEntry[];
  steps: number;
  startedAt: number;
  limits: RunLimits;
  now: () => number;
  random: () => number;
};
