import type {
  BinaryOperator,
  Expression,
  RoundMode,
} from "../program/Expression";
import type { CompileContext } from "./CompileContext";
import type { CompileTools } from "./CompileTools";
import type { SerializedBlock } from "./SerializedWorkspace";
import { allDefined } from "./allDefined";
import { fieldText } from "./fieldText";

type ExpressionCompiler = (
  block: SerializedBlock,
  context: CompileContext,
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

const binary: ExpressionCompiler = (block, _context, tools) => {
  const operator = operators[fieldText(block, "OP")];

  const operands = [
    tools.value("A", "left"),
    tools.value("B", "right"),
  ] as const;

  if (!operator || !allDefined(operands)) return undefined;
  const [left, right] = operands;
  return { blockId: block.id, kind: "binary", operator, left, right };
};

const length: ExpressionCompiler = (block, _context, tools) => {
  const operand = tools.value("VALUE", "value");
  return operand && { blockId: block.id, kind: "length", operand };
};

const joinPartCount = (block: SerializedBlock): number => {
  const state = block.extraState as { itemCount?: unknown } | undefined;
  return typeof state?.itemCount === "number" ? state.itemCount : 2;
};

/** Compilers for every block that produces a value, by block type. */
export const expressionCompilers: Record<string, ExpressionCompiler> = {
  math_number: (block) => ({
    blockId: block.id,
    kind: "literal",
    value: Number(fieldText(block, "NUM")),
  }),
  text: (block) => ({
    blockId: block.id,
    kind: "literal",
    value: fieldText(block, "TEXT"),
  }),
  logic_boolean: (block) => ({
    blockId: block.id,
    kind: "literal",
    value: fieldText(block, "BOOL") === "TRUE",
  }),
  variables_get: (block, _context, tools) => {
    const name = tools.variable("VAR");
    return name === undefined
      ? undefined
      : { blockId: block.id, kind: "variable", name };
  },
  cutaway_input: (block, context) => {
    const name = fieldText(block, "NAME").trim();

    if (!context.inputs.includes(name)) {
      context.problems.push({
        blockId: block.id,
        message: `This endpoint has no input called "${name}".`,
      });

      return undefined;
    }

    return { blockId: block.id, kind: "input", name };
  },
  math_arithmetic: binary,
  logic_compare: binary,
  logic_operation: binary,
  math_modulo: (block, _context, tools) => {
    const operands = [
      tools.value("DIVIDEND", "number"),
      tools.value("DIVISOR", "divisor"),
    ] as const;

    if (!allDefined(operands)) return undefined;
    const [left, right] = operands;
    return {
      blockId: block.id,
      kind: "binary",
      operator: "modulo",
      left,
      right,
    };
  },
  logic_negate: (block, _context, tools) => {
    const operand = tools.value("BOOL", "condition");
    return operand && { blockId: block.id, kind: "not", operand };
  },
  math_round: (block, _context, tools) => {
    const mode = roundModes[fieldText(block, "OP")];
    const operand = tools.value("NUM", "number");
    return (
      mode && operand && { blockId: block.id, kind: "round", mode, operand }
    );
  },
  math_random_int: (block, _context, tools) => {
    const bounds = [
      tools.value("FROM", "from"),
      tools.value("TO", "to"),
    ] as const;

    if (!allDefined(bounds)) return undefined;
    const [from, to] = bounds;
    return { blockId: block.id, kind: "random", from, to };
  },
  text_join: (block, _context, tools) => {
    const parts = Array.from({ length: joinPartCount(block) }, (_, index) =>
      tools.optionalValue(`ADD${index}`),
    ).filter((part) => part !== undefined);

    return { blockId: block.id, kind: "join", parts };
  },
  text_length: length,
  lists_length: length,
  lists_create_empty: (block) => ({ blockId: block.id, kind: "empty_list" }),
  cutaway_list_item: (block, _context, tools) => {
    const operands = [
      tools.value("INDEX", "position"),
      tools.value("LIST", "list"),
    ] as const;

    if (!allDefined(operands)) return undefined;
    const [index, list] = operands;
    return { blockId: block.id, kind: "list_item", index, list };
  },
};
