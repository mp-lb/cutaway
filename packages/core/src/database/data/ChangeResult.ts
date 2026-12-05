import type { Database } from "./Data";
import type { RowRef } from "./RowRef";

/** Something a change did, for showing its knock-on effects. */
export type ChangeEffect =
  | ({ kind: "inserted" | "updated" | "deleted" } & RowRef)
  | ({ kind: "cleared"; column: string } & RowRef);

export type ChangeFailure = {
  message: string;
  /** The column the problem is in, when it's about one. */
  column?: string;
  /** Rows that stopped a delete. */
  blockedBy?: RowRef[];
};

/** The outcome of changing data or the schema. Failed changes change nothing. */
export type ChangeResult =
  | { ok: true; database: Database; effects: ChangeEffect[] }
  | { ok: false; error: ChangeFailure };
