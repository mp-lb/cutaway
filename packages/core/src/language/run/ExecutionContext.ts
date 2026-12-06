import type { ChangeEffect } from "../../database/data/ChangeResult";
import type { Database } from "../../database/data/Data";
import type { SavedQuery } from "../../database/query/SavedQuery";
import type { Value } from "../values/Value";
import type { LogEntry } from "./LogEntry";
import type { RunLimits } from "./RunLimits";

/** Everything one call of a procedure reads and changes while it runs. */
export type ExecutionContext = {
  inputs: Map<string, Value>;
  /** Variables start empty for every call. Use the database to keep data. */
  variables: Map<string, Value>;
  logs: LogEntry[];
  /**
   * The database as this call has changed it so far. It's only kept if the
   * call finishes, so a call that refuses or fails changes nothing.
   */
  database: Database | undefined;
  queries: readonly SavedQuery[];
  /** Every row this call has saved, in order. */
  changes: ChangeEffect[];
  steps: number;
  startedAt: number;
  limits: RunLimits;
  now: () => number;
  random: () => number;
};
