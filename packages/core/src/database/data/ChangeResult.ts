import type { Database } from "./Data";
import type { RowRef } from "./RowRef";

/** The link that caused a knock-on effect: this row's column pointed at `target`. */
export type EffectCause = {
  column: string;
  target: RowRef;
};

/**
 * Something a change did, for showing its knock-on effects. Rows deleted or
 * cleared because of a link say which link (`via`).
 */
export type ChangeEffect =
  | ({ kind: "inserted" | "updated" } & RowRef)
  | ({ kind: "deleted"; via?: EffectCause } & RowRef)
  | ({ kind: "cleared"; column: string; via: EffectCause } & RowRef);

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
