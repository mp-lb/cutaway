import type { Expression } from "../program/Expression";
import type { Statement } from "../program/Statement";
import type { CompileContext } from "./CompileContext";
import type { CompileTools } from "./CompileTools";
import type { SerializedBlock } from "./SerializedWorkspace";
import { connectedBlock } from "./connectedBlock";
import { variableName } from "./variableName";

type Compilers = {
  expression: (
    block: SerializedBlock,
    context: CompileContext,
  ) => Expression | undefined;
  chain: (
    block: SerializedBlock | undefined,
    context: CompileContext,
  ) => Statement[];
};

/** Builds the helpers a block compiler uses to read the block's slots. */
export const createCompileTools = (
  block: SerializedBlock,
  context: CompileContext,
  compilers: Compilers,
): CompileTools => ({
  value: (inputName, label) => {
    const child = connectedBlock(block, inputName);

    if (!child) {
      context.problems.push({
        blockId: block.id,
        message: `The "${label}" slot is empty.`,
      });

      return undefined;
    }

    return compilers.expression(child, context);
  },
  optionalValue: (inputName) => {
    const child = connectedBlock(block, inputName);
    return child && compilers.expression(child, context);
  },
  statements: (inputName) =>
    compilers.chain(connectedBlock(block, inputName), context),
  variable: (fieldName) => {
    const name = variableName(block, fieldName, context);
    if (name) return name;
    context.problems.push({
      blockId: block.id,
      message: "Choose a variable for this block.",
    });

    return undefined;
  },
});
