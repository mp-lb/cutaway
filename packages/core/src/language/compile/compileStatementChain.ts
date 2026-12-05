import type { Statement } from "../program/Statement";
import type { CompileContext } from "./CompileContext";
import type { SerializedBlock } from "./SerializedWorkspace";
import { compileExpression } from "./compileExpression";
import { createCompileTools } from "./createCompileTools";
import { statementCompilers } from "./statementCompilers";

/** Compiles a block and every block stacked underneath it. */
export const compileStatementChain = (
  first: SerializedBlock | undefined,
  context: CompileContext,
): Statement[] => {
  const statements: Statement[] = [];

  for (let block = first; block; block = block.next?.block) {
    const compiler = statementCompilers[block.type];

    if (!compiler) {
      context.problems.push({
        blockId: block.id,
        message: "This block can't be used as a step.",
      });

      continue;
    }

    const tools = createCompileTools(block, context, {
      expression: compileExpression,
      chain: compileStatementChain,
    });

    const statement = compiler(block, tools);
    if (statement) statements.push(statement);
  }

  return statements;
};
