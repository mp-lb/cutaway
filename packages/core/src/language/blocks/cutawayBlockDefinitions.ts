/**
 * Blockly JSON definitions for the blocks Cutaway adds. Everything else in the
 * toolbox is one of Blockly's built-in blocks. The compiler reads the field and
 * input names used here, so change both together. Styles are defined by the
 * editor theme.
 *
 * Two database blocks change shape to fit the chosen query or table, so the
 * editor defines them in code. The compiler expects:
 * - `cutaway_run_query`: field QUERY, extra state `{ inputs: string[] }`, and
 *   a value input `INPUT_<name>` for each input.
 * - `cutaway_save` (a statement) and `cutaway_save_row` (gives the saved
 *   row): field TABLE, extra state `{ columns: string[] }`, and an optional
 *   value input `COLUMN_<name>` for each column, including `id`.
 */
export const cutawayBlockDefinitions = [
  {
    type: "cutaway_procedure",
    message0: "when %1 is called",
    args0: [{ type: "field_input", name: "NAME", text: "my procedure" }],
    message1: "with inputs %1",
    args1: [{ type: "field_input", name: "INPUTS", text: "" }],
    message2: "%1",
    args2: [{ type: "input_statement", name: "BODY" }],
    style: "procedure_blocks",
    tooltip:
      "A procedure is a function a client can call by name. List its inputs, separated by commas.",
  },
  {
    type: "cutaway_input",
    message0: "input %1",
    args0: [{ type: "field_input", name: "NAME", text: "name" }],
    output: null,
    style: "procedure_blocks",
    tooltip: "The value the caller sent for one of this procedure's inputs.",
  },
  {
    type: "cutaway_return",
    message0: "return %1",
    args0: [{ type: "input_value", name: "VALUE" }],
    previousStatement: null,
    style: "procedure_blocks",
    tooltip: "Stop here and send this value back to the caller.",
  },
  {
    type: "cutaway_refuse",
    message0: "refuse with %1",
    args0: [{ type: "input_value", name: "MESSAGE" }],
    previousStatement: null,
    style: "procedure_blocks",
    tooltip:
      "Stop here and tell the caller why. Nothing this call saved is kept.",
  },
  {
    type: "cutaway_column",
    message0: "%1 of %2",
    args0: [
      { type: "field_input", name: "COLUMN", text: "name" },
      { type: "input_value", name: "ROW" },
    ],
    inputsInline: true,
    output: null,
    style: "database_blocks",
    tooltip:
      "One column's value from a row. Columns from joined tables are named like flavours.name.",
  },
  {
    type: "cutaway_empty",
    message0: "empty",
    output: null,
    style: "logic_blocks",
    tooltip: "No value, like an empty cell in a table.",
  },
  {
    type: "cutaway_log",
    message0: "log %1",
    args0: [{ type: "input_value", name: "VALUE" }],
    previousStatement: null,
    nextStatement: null,
    style: "output_blocks",
    tooltip: "Write a value to the log, to see what your program is doing.",
  },
  {
    type: "cutaway_list_item",
    message0: "item %1 of %2",
    args0: [
      { type: "input_value", name: "INDEX", check: "Number" },
      { type: "input_value", name: "LIST" },
    ],
    inputsInline: true,
    output: null,
    style: "list_blocks",
    tooltip: "The item at this position in a list. The first item is item 1.",
  },
  {
    type: "cutaway_list_add",
    message0: "add %1 to %2",
    args0: [
      { type: "input_value", name: "ITEM" },
      { type: "field_variable", name: "VAR", variable: "list" },
    ],
    inputsInline: true,
    previousStatement: null,
    nextStatement: null,
    style: "list_blocks",
    tooltip: "Add an item to the end of the list in this variable.",
  },
];
