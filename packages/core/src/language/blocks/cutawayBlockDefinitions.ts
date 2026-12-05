import { blockColours } from "./blockColours";

/**
 * Blockly JSON definitions for the blocks Cutaway adds. Everything else in the
 * toolbox is one of Blockly's built-in blocks. The compiler reads the field and
 * input names used here, so change both together.
 */
export const cutawayBlockDefinitions = [
  {
    type: "cutaway_endpoint",
    message0: "when %1 is called",
    args0: [{ type: "field_input", name: "NAME", text: "myEndpoint" }],
    message1: "with inputs %1",
    args1: [{ type: "field_input", name: "INPUTS", text: "" }],
    message2: "%1",
    args2: [{ type: "input_statement", name: "BODY" }],
    colour: blockColours.endpoints,
    tooltip:
      "An endpoint is a function a client can call by name. List its inputs, separated by commas.",
  },
  {
    type: "cutaway_input",
    message0: "input %1",
    args0: [{ type: "field_input", name: "NAME", text: "name" }],
    output: null,
    colour: blockColours.endpoints,
    tooltip: "The value the caller sent for one of this endpoint's inputs.",
  },
  {
    type: "cutaway_return",
    message0: "return %1",
    args0: [{ type: "input_value", name: "VALUE" }],
    previousStatement: null,
    colour: blockColours.endpoints,
    tooltip: "Stop here and send this value back to the caller.",
  },
  {
    type: "cutaway_log",
    message0: "log %1",
    args0: [{ type: "input_value", name: "VALUE" }],
    previousStatement: null,
    nextStatement: null,
    colour: blockColours.output,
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
    colour: blockColours.lists,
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
    colour: blockColours.lists,
    tooltip: "Add an item to the end of the list in this variable.",
  },
];
