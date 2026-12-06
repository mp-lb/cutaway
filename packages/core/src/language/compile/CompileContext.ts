import type { Problem } from "../dsl/Problem";

/** State shared while compiling one procedure. */
export type CompileContext = {
  /** Variable names by Blockly variable id. */
  variableNames: Map<string, string>;
  problems: Problem[];
};
