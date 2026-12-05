import type { CompileProblem } from "../program/CompileProblem";

/** State shared while compiling one endpoint. */
export type CompileContext = {
  /** Variable names by Blockly variable id. */
  variableNames: Map<string, string>;
  /** The inputs the current endpoint declares. */
  inputs: string[];
  problems: CompileProblem[];
};
