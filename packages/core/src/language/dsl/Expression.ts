import type { Value } from "../values/Value";

export type BinaryOperator =
  | "add"
  | "subtract"
  | "multiply"
  | "divide"
  | "power"
  | "modulo"
  | "equal"
  | "not_equal"
  | "less"
  | "less_or_equal"
  | "greater"
  | "greater_or_equal"
  | "and"
  | "or";

export type RoundMode = "round" | "round_up" | "round_down";

/** A value for a named slot: a query's input, or a column when saving. */
export type NamedExpression = { name: string; value: Expression };

/** Something that produces a value. `id` links a node back to its block. */
export type Expression = { id?: string } & (
  | { kind: "literal"; value: Value }
  | { kind: "variable"; name: string }
  | { kind: "input"; name: string }
  | {
      kind: "binary";
      operator: BinaryOperator;
      left: Expression;
      right: Expression;
    }
  | { kind: "not"; operand: Expression }
  | { kind: "join"; parts: Expression[] }
  | { kind: "length"; operand: Expression }
  | { kind: "round"; mode: RoundMode; operand: Expression }
  | { kind: "random"; from: Expression; to: Expression }
  | { kind: "empty_list" }
  | { kind: "list_item"; list: Expression; index: Expression }
  /** Runs a saved query. Gives a list of rows. */
  | { kind: "run_query"; query: string; inputs: NamedExpression[] }
  /** One column's value from a row. */
  | { kind: "column"; row: Expression; column: string }
  /** Saves a row (see the `save` statement) and gives the saved row. */
  | { kind: "save"; table: string; values: NamedExpression[] }
);
