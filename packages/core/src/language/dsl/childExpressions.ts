import type { Expression } from "./Expression";

/** The expressions directly inside an expression. */
export const childExpressions = (expression: Expression): Expression[] => {
  switch (expression.kind) {
    case "literal":
    case "variable":
    case "input":
    case "empty_list":
      return [];
    case "binary":
      return [expression.left, expression.right];
    case "not":
    case "length":
    case "round":
      return [expression.operand];
    case "join":
      return expression.parts;
    case "random":
      return [expression.from, expression.to];
    case "list_item":
      return [expression.list, expression.index];
    case "run_query":
      return expression.inputs.map(({ value }) => value);
    case "column":
      return [expression.row];
    case "save":
      return expression.values.map(({ value }) => value);
  }
};
