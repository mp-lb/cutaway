import type { Expression } from "./Expression";

export type ConditionalBranch = {
  condition: Expression;
  body: Statement[];
};

/** Something a program does. Every node remembers its block. */
export type Statement = { blockId: string } & (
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
);
