import type {
  SerializedBlock,
  SerializedWorkspace,
} from "../compile/SerializedWorkspace";

/**
 * Small builders for Blockly's workspace JSON, so tests and the starter
 * workspace read like the block programs they describe.
 */
let nextId = 0;
const id = () => `block${(nextId += 1)}`;

type Block = SerializedBlock;

const variableField = (name: string) => ({ id: `var-${name}` });

const block = (
  type: string,
  parts: Omit<Block, "type" | "id"> = {},
  blockId = id(),
): Block => ({ type, id: blockId, ...parts });

const inputs = (values: Record<string, Block | undefined>) =>
  Object.fromEntries(
    Object.entries(values)
      .filter(([, value]) => value !== undefined)
      .map(([name, value]) => [name, { block: value }]),
  );

/** Links blocks so each one runs after the previous. */
export const stack = (...blocks: Block[]): Block | undefined => {
  blocks.reduce<Block | undefined>((previous, current) => {
    if (previous) previous.next = { block: current };

    return current;
  }, undefined);

  return blocks[0];
};

export const number = (value: number) =>
  block("math_number", { fields: { NUM: value } });
export const text = (value: string) =>
  block("text", { fields: { TEXT: value } });
export const boolean = (value: boolean) =>
  block("logic_boolean", { fields: { BOOL: value ? "TRUE" : "FALSE" } });
export const input = (name: string) =>
  block("cutaway_input", { fields: { NAME: name } });
export const get = (name: string) =>
  block("variables_get", { fields: { VAR: variableField(name) } });
export const emptyList = () => block("lists_create_empty");

const arithmeticOps = {
  "+": "ADD",
  "-": "MINUS",
  "*": "MULTIPLY",
  "/": "DIVIDE",
  "^": "POWER",
};

const compareOps = {
  "=": "EQ",
  "!=": "NEQ",
  "<": "LT",
  "<=": "LTE",
  ">": "GT",
  ">=": "GTE",
};

export const math = (
  left: Block,
  op: keyof typeof arithmeticOps,
  right: Block,
) =>
  block("math_arithmetic", {
    fields: { OP: arithmeticOps[op] },
    inputs: inputs({ A: left, B: right }),
  });
export const compare = (
  left: Block,
  op: keyof typeof compareOps,
  right: Block,
) =>
  block("logic_compare", {
    fields: { OP: compareOps[op] },
    inputs: inputs({ A: left, B: right }),
  });
export const logic = (left: Block, op: "AND" | "OR", right: Block) =>
  block("logic_operation", {
    fields: { OP: op },
    inputs: inputs({ A: left, B: right }),
  });
export const join = (...parts: Block[]) =>
  block("text_join", {
    extraState: { itemCount: parts.length },
    inputs: inputs(
      Object.fromEntries(parts.map((part, index) => [`ADD${index}`, part])),
    ),
  });
export const length = (value: Block) =>
  block("lists_length", { inputs: inputs({ VALUE: value }) });
export const item = (index: Block, list: Block) =>
  block("cutaway_list_item", { inputs: inputs({ INDEX: index, LIST: list }) });
export const random = (from: Block, to: Block) =>
  block("math_random_int", { inputs: inputs({ FROM: from, TO: to }) });

export const set = (name: string, value?: Block) =>
  block("variables_set", {
    fields: { VAR: variableField(name) },
    inputs: inputs({ VALUE: value }),
  });
export const change = (name: string, by: Block) =>
  block("math_change", {
    fields: { VAR: variableField(name) },
    inputs: inputs({ DELTA: by }),
  });
export const addTo = (name: string, value: Block) =>
  block("cutaway_list_add", {
    fields: { VAR: variableField(name) },
    inputs: inputs({ ITEM: value }),
  });
export const log = (value: Block) =>
  block("cutaway_log", { inputs: inputs({ VALUE: value }) });
export const returns = (value?: Block, blockId?: string) =>
  block("cutaway_return", { inputs: inputs({ VALUE: value }) }, blockId);

export const ifElse = (
  branches: [Block | undefined, Block[]][],
  otherwise?: Block[],
) =>
  block("controls_if", {
    extraState: {
      elseIfCount: branches.length - 1,
      hasElse: otherwise !== undefined,
    },
    inputs: inputs(
      Object.fromEntries([
        ...branches.flatMap(([condition, body], index) => [
          [`IF${index}`, condition],
          [`DO${index}`, stack(...body)],
        ]),
        ["ELSE", otherwise && stack(...otherwise)],
      ]),
    ),
  });
export const repeat = (times: Block, ...body: Block[]) =>
  block("controls_repeat_ext", {
    inputs: inputs({ TIMES: times, DO: stack(...body) }),
  });
export const repeatWhile = (
  mode: "WHILE" | "UNTIL",
  condition: Block,
  ...body: Block[]
) =>
  block("controls_whileUntil", {
    fields: { MODE: mode },
    inputs: inputs({ BOOL: condition, DO: stack(...body) }),
  });
export const forEach = (name: string, list: Block, ...body: Block[]) =>
  block("controls_forEach", {
    fields: { VAR: variableField(name) },
    inputs: inputs({ LIST: list, DO: stack(...body) }),
  });

export const empty = () => block("cutaway_empty");
export const refuse = (message: Block) =>
  block("cutaway_refuse", { inputs: inputs({ MESSAGE: message }) });
export const column = (name: string, row: Block) =>
  block("cutaway_column", {
    fields: { COLUMN: name },
    inputs: inputs({ ROW: row }),
  });
export const runQuery = (name: string, values: Record<string, Block> = {}) =>
  block("cutaway_run_query", {
    fields: { QUERY: name },
    extraState: { inputs: Object.keys(values) },
    inputs: inputs(
      Object.fromEntries(
        Object.entries(values).map(([input, value]) => [
          `INPUT_${input}`,
          value,
        ]),
      ),
    ),
  });

const saveParts = (table: string, values: Record<string, Block>) => ({
  fields: { TABLE: table },
  extraState: { columns: Object.keys(values) },
  inputs: inputs(
    Object.fromEntries(
      Object.entries(values).map(([name, value]) => [`COLUMN_${name}`, value]),
    ),
  ),
});

export const save = (table: string, values: Record<string, Block>) =>
  block("cutaway_save", saveParts(table, values));
export const saveRow = (table: string, values: Record<string, Block>) =>
  block("cutaway_save_row", saveParts(table, values));

export const procedure = (name: string, inputNames: string, ...body: Block[]) =>
  block("cutaway_procedure", {
    fields: { NAME: name, INPUTS: inputNames },
    inputs: inputs({ BODY: stack(...body) }),
  });

/** A workspace with these top-level blocks and variables. */
export const workspace = (
  blocks: Block[],
  variables: string[] = [],
): SerializedWorkspace => ({
  blocks: { blocks },
  variables: variables.map((name) => ({ id: `var-${name}`, name })),
});
