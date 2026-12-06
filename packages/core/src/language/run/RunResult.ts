import type { ChangeEffect } from "../../database/data/ChangeResult";
import type { Database } from "../../database/data/Data";
import type { Value } from "../values/Value";
import type { LogEntry } from "./LogEntry";

export type RunFailure = {
  message: string;
  /** The block that caused the problem, when there is one. */
  nodeId?: string;
  /** True when the program refused on purpose, rather than going wrong. */
  refused?: boolean;
};

/** What happened when a procedure was called. */
export type RunResult = { logs: LogEntry[]; steps: number } & (
  | {
      ok: true;
      value: Value;
      /** The database with this call's changes, when it was given one. */
      database?: Database;
      changes: ChangeEffect[];
    }
  | { ok: false; error: RunFailure }
);
