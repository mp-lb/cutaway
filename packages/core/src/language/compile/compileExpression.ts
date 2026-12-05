import type { Expression } from "../program/Expression";
import type { CompileContext } from "./CompileContext";
import type { SerializedBlock } from "./SerializedWorkspace";
import { compileStatementChain } from "./compileStatementChain";
import { createCompileTools } from "./createCompileTools";
import { expressionCompilers } from "./expressionCompilers";

/** Compiles a block that produces a value. */
export const compileExpression = (
  block: SerializedBlock,
  context: CompileContext,
): Expression | undefined => {
  const compiler = expressionCompilers[block.type];

  if (!compiler) {
    context.problems.push({
      blockId: block.id,
      message: "This block can't be used as a value.",
    });

    return undefined;
  }

  const tools = createCompileTools(block, context, {
    expression: compileExpression,
    chain: compileStatementChain,
  });

  return compiler(block, context, tools);
};
