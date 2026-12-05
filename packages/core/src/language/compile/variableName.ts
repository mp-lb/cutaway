import type { CompileContext } from "./CompileContext";
import type { SerializedBlock } from "./SerializedWorkspace";

/** The name of the variable chosen in a variable field. */
export const variableName = (
  block: SerializedBlock,
  fieldName: string,
  context: CompileContext,
): string | undefined => {
  const field = block.fields?.[fieldName];
  if (typeof field !== "object" || field === null) return undefined;
  const { id, name } = field as { id?: unknown; name?: unknown };

  if (typeof id === "string" && context.variableNames.has(id)) {
    return context.variableNames.get(id);
  }

  return typeof name === "string" ? name : undefined;
};
