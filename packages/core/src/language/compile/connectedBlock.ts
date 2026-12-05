import type { SerializedBlock } from "./SerializedWorkspace";

/** The block plugged into an input, falling back to its shadow block. */
export const connectedBlock = (
  block: SerializedBlock,
  inputName: string,
): SerializedBlock | undefined => {
  const connection = block.inputs?.[inputName];
  return connection?.block ?? connection?.shadow;
};
