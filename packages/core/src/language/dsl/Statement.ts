import type { Expression, NamedExpression } from "./Expression";

export type ConditionalBranch = {
  condition: Expression;
  body: Statement[];
};

/** Something a program does. `id` links a node back to its block. */
export type Statement = { id?: string } & (
  | { kind: "set"; name: string; value: Expression }
  | { kind: "change"; name: string; by: Expression }
  | { kind: "if"; branches: ConditionalBranch[]; otherwise: Statement[] }
  | { kind: "repeat"; times: Expression; body: Statement[] }
  | {
      kind: "repeat_while";
      mode: "while" | "until";
      condition: Expression;
      body: Statement[];
    }
  | { kind: "for_each"; name: string; list: Expression; body: Statement[] }
  | { kind: "add_to_list"; name: string; item: Expression }
  | { kind: "log"; value: Expression }
  | { kind: "return"; value: Expression }
  /**
   * Saves a row to a table: with an `id` value it changes that row, and
   * without one it adds a new row. Columns left out keep their value.
   */
  | { kind: "save"; table: string; values: NamedExpression[] }
  /** Stops the call, telling the caller why. Nothing it saved is kept. */
  | { kind: "refuse"; message: Expression }
);
