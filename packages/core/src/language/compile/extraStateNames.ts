import type { SerializedBlock } from "./SerializedWorkspace";

/** A list of names saved in a block's extra state, such as a query's inputs. */
export const extraStateNames = (
  block: SerializedBlock,
  key: string,
): string[] => {
  const state = block.extraState as Record<string, unknown> | undefined;
  const names = state?.[key];

  return Array.isArray(names)
    ? names.filter((name): name is string => typeof name === "string")
    : [];
};
