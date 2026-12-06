import type { Expression } from "./Expression";
import type { Statement } from "./Statement";

type StatementParts = {
  expressions: Expression[];
  bodies: Statement[][];
};

/** The expressions and nested blocks of statements directly inside a statement. */
export const statementParts = (statement: Statement): StatementParts => {
  switch (statement.kind) {
    case "set":
      return { expressions: [statement.value], bodies: [] };
    case "change":
      return { expressions: [statement.by], bodies: [] };
    case "if":
      return {
        expressions: statement.branches.map(({ condition }) => condition),
        bodies: [
          ...statement.branches.map((branch) => branch.body),
          statement.otherwise,
        ],
      };
    case "repeat":
      return { expressions: [statement.times], bodies: [statement.body] };
    case "repeat_while":
      return { expressions: [statement.condition], bodies: [statement.body] };
    case "for_each":
      return { expressions: [statement.list], bodies: [statement.body] };
    case "add_to_list":
      return { expressions: [statement.item], bodies: [] };
    case "log":
    case "return":
      return { expressions: [statement.value], bodies: [] };
    case "save":
      return {
        expressions: statement.values.map(({ value }) => value),
        bodies: [],
      };
    case "refuse":
      return { expressions: [statement.message], bodies: [] };
  }
};
