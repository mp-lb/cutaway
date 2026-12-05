import type { Value } from "../values/Value";
import type { LogEntry } from "./LogEntry";

export type RunFailure = {
  message: string;
  /** The block that caused the problem, when there is one. */
  blockId?: string;
};

/** What happened when an endpoint was called. */
export type RunResult = { logs: LogEntry[]; steps: number } & (
  | { ok: true; value: Value }
  | { ok: false; error: RunFailure }
);
