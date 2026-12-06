import { blockColours } from "./blockColours";

const number = (value: number) => ({
  shadow: { type: "math_number", fields: { NUM: value } },
});

const text = (value: string) => ({
  shadow: { type: "text", fields: { TEXT: value } },
});

/** The Blockly toolbox: the palette of blocks people drag from. */
export const toolbox = {
  kind: "categoryToolbox",
  contents: [
    {
      kind: "category",
      name: "Procedures",
      colour: blockColours.procedures,
      contents: [
        { kind: "block", type: "cutaway_procedure" },
        { kind: "block", type: "cutaway_input" },
        { kind: "block", type: "cutaway_return" },
        {
          kind: "block",
          type: "cutaway_refuse",
          inputs: { MESSAGE: text("Sorry, ") },
        },
      ],
    },
    {
      kind: "category",
      name: "Control",
      colour: blockColours.control,
      contents: [
        { kind: "block", type: "controls_if" },
        {
          kind: "block",
          type: "controls_if",
          extraState: { hasElse: true },
        },
        {
          kind: "block",
          type: "controls_repeat_ext",
          inputs: { TIMES: number(10) },
        },
        { kind: "block", type: "controls_whileUntil" },
        { kind: "block", type: "controls_forEach" },
      ],
    },
    {
      kind: "category",
      name: "Operators",
      colour: blockColours.operators,
      contents: [
        {
          kind: "block",
          type: "math_arithmetic",
          inputs: { A: number(1), B: number(1) },
        },
        {
          kind: "block",
          type: "math_modulo",
          inputs: { DIVIDEND: number(10), DIVISOR: number(3) },
        },
        { kind: "block", type: "math_round", inputs: { NUM: number(3.5) } },
        {
          kind: "block",
          type: "math_random_int",
          inputs: { FROM: number(1), TO: number(10) },
        },
        { kind: "block", type: "logic_compare" },
        { kind: "block", type: "logic_operation" },
        { kind: "block", type: "logic_negate" },
        { kind: "block", type: "math_number" },
        { kind: "block", type: "text" },
        { kind: "block", type: "logic_boolean" },
        { kind: "block", type: "cutaway_empty" },
        {
          kind: "block",
          type: "text_join",
          inputs: { ADD0: text("hello "), ADD1: text("world") },
        },
        { kind: "block", type: "text_length", inputs: { VALUE: text("abc") } },
      ],
    },
    {
      kind: "category",
      name: "Variables",
      colour: blockColours.variables,
      custom: "VARIABLE",
    },
    {
      kind: "category",
      name: "Lists",
      colour: blockColours.lists,
      contents: [
        { kind: "block", type: "lists_create_empty" },
        { kind: "block", type: "cutaway_list_add" },
        {
          kind: "block",
          type: "cutaway_list_item",
          inputs: { INDEX: number(1) },
        },
        { kind: "block", type: "lists_length" },
        { kind: "block", type: "controls_forEach" },
      ],
    },
    {
      kind: "category",
      name: "Database",
      colour: blockColours.database,
      // Filled by the editor with a block for each saved query and table.
      custom: "CUTAWAY_DATABASE",
    },
    {
      kind: "category",
      name: "Output",
      colour: blockColours.output,
      contents: [{ kind: "block", type: "cutaway_log" }],
    },
  ],
};
