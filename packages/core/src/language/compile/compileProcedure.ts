import type { Procedure } from "../dsl/Procedure";
import type { Problem } from "../dsl/Problem";
import type { SerializedBlock } from "./SerializedWorkspace";
import { compileStatementChain } from "./compileStatementChain";
import { connectedBlock } from "./connectedBlock";
import { fieldText } from "./fieldText";
import { parseInputDeclarations } from "./parseInputDeclarations";

type ProcedureResult = {
  procedure: Procedure;
  problems: Problem[];
};

/**
 * Turns a procedure block and the blocks inside it into DSL. Only problems
 * with the blocks themselves are reported here; rules about names and inputs
 * are checked on the DSL afterwards.
 */
export const compileProcedure = (
  block: SerializedBlock,
  variableNames: Map<string, string>,
): ProcedureResult => {
  const declarations = parseInputDeclarations(fieldText(block, "INPUTS"));

  const context = {
    variableNames,
    problems: declarations.problems.map((message) => ({
      nodeId: block.id,
      message,
    })),
  };

  const body = compileStatementChain(connectedBlock(block, "BODY"), context);

  return {
    procedure: {
      id: block.id,
      name: fieldText(block, "NAME").trim(),
      inputs: declarations.inputs,
      body,
    },
    problems: context.problems,
  };
};
