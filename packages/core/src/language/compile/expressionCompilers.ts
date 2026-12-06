import type { BinaryOperator, Expression, RoundMode } from "../dsl/Expression";
import type { CompileTools } from "./CompileTools";
import type { SerializedBlock } from "./SerializedWorkspace";
import { allDefined } from "./allDefined";
import { compileNamedValues } from "./compileNamedValues";
import { extraStateNames } from "./extraStateNames";
import { fieldText } from "./fieldText";

type ExpressionCompiler = (
  block: SerializedBlock,
  tools: CompileTools,
) => Expression | undefined;

const operators: Record<string, BinaryOperator> = {
  ADD: "add",
  MINUS: "subtract",
  MULTIPLY: "multiply",
  DIVIDE: "divide",
  POWER: "power",
  EQ: "equal",
  NEQ: "not_equal",
  LT: "less",
  LTE: "less_or_equal",
  GT: "greater",
  GTE: "greater_or_equal",
  AND: "and",
  OR: "or",
};

const roundModes: Record<string, RoundMode> = {
  ROUND: "round",
  ROUNDUP: "round_up",
  ROUNDDOWN: "round_down",
};

const binary: ExpressionCompiler = (block, tools) => {
  const operator = operators[fieldText(block, "OP")];

  const operands = [
    tools.value("A", "left"),
    tools.value("B", "right"),
  ] as const;

  if (!operator || !allDefined(operands)) return undefined;
  const [left, right] = operands;
  return { id: block.id, kind: "binary", operator, left, right };
};

const length: ExpressionCompiler = (block, tools) => {
  const operand = tools.value("VALUE", "value");
  return operand && { id: block.id, kind: "length", operand };
};

const joinPartCount = (block: SerializedBlock): number => {
  const state = block.extraState as { itemCount?: unknown } | undefined;
  return typeof state?.itemCount === "number" ? state.itemCount : 2;
};

/** Compilers for every block that produces a value, by block type. */
export const expressionCompilers: Record<string, ExpressionCompiler> = {
  math_number: (block) => ({
    id: block.id,
    kind: "literal",
    value: Number(fieldText(block, "NUM")),
  }),
  text: (block) => ({
    id: block.id,
    kind: "literal",
    value: fieldText(block, "TEXT"),
  }),
  logic_boolean: (block) => ({
    id: block.id,
    kind: "literal",
    value: fieldText(block, "BOOL") === "TRUE",
  }),
  variables_get: (block, tools) => {
    const name = tools.variable("VAR");
    return name === undefined
      ? undefined
      : { id: block.id, kind: "variable", name };
  },
  cutaway_input: (block) => ({
    id: block.id,
    kind: "input",
    name: fieldText(block, "NAME").trim(),
  }),
  math_arithmetic: binary,
  logic_compare: binary,
  logic_operation: binary,
  math_modulo: (block, tools) => {
    const operands = [
      tools.value("DIVIDEND", "number"),
      tools.value("DIVISOR", "divisor"),
    ] as const;

    if (!allDefined(operands)) return undefined;
    const [left, right] = operands;
    return {
      id: block.id,
      kind: "binary",
      operator: "modulo",
      left,
      right,
    };
  },
  logic_negate: (block, tools) => {
    const operand = tools.value("BOOL", "condition");
    return operand && { id: block.id, kind: "not", operand };
  },
  math_round: (block, tools) => {
    const mode = roundModes[fieldText(block, "OP")];
    const operand = tools.value("NUM", "number");
    return mode && operand && { id: block.id, kind: "round", mode, operand };
  },
  math_random_int: (block, tools) => {
    const bounds = [
      tools.value("FROM", "from"),
      tools.value("TO", "to"),
    ] as const;

    if (!allDefined(bounds)) return undefined;
    const [from, to] = bounds;
    return { id: block.id, kind: "random", from, to };
  },
  text_join: (block, tools) => {
    const parts = Array.from({ length: joinPartCount(block) }, (_, index) =>
      tools.optionalValue(`ADD${index}`),
    ).filter((part) => part !== undefined);

    return { id: block.id, kind: "join", parts };
  },
  text_length: length,
  lists_length: length,
  lists_create_empty: (block) => ({ id: block.id, kind: "empty_list" }),
  cutaway_empty: (block) => ({ id: block.id, kind: "literal", value: null }),
  cutaway_run_query: (block, tools) => {
    const inputs = compileNamedValues(tools, {
      names: extraStateNames(block, "inputs"),
      prefix: "INPUT_",
      required: true,
    });

    return (
      inputs && {
        id: block.id,
        kind: "run_query",
        query: fieldText(block, "QUERY"),
        inputs,
      }
    );
  },
  cutaway_column: (block, tools) => {
    const row = tools.value("ROW", "row");

    return (
      row && {
        id: block.id,
        kind: "column",
        row,
        column: fieldText(block, "COLUMN").trim(),
      }
    );
  },
  cutaway_save_row: (block, tools) => ({
    id: block.id,
    kind: "save",
    table: fieldText(block, "TABLE"),
    values:
      compileNamedValues(tools, {
        names: extraStateNames(block, "columns"),
        prefix: "COLUMN_",
        required: false,
      }) ?? [],
  }),
  cutaway_list_item: (block, tools) => {
    const operands = [
      tools.value("INDEX", "position"),
      tools.value("LIST", "list"),
    ] as const;

    if (!allDefined(operands)) return undefined;
    const [index, list] = operands;
    return { id: block.id, kind: "list_item", index, list };
  },
};
