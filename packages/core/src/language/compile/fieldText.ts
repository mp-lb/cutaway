import type { SerializedBlock } from "./SerializedWorkspace";

/** A field's value as text ("" when missing). */
export const fieldText = (
  block: SerializedBlock,
  fieldName: string,
): string => {
  const value = block.fields?.[fieldName];
  if (typeof value === "string") return value;

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  return "";
};
