/** Names saved in a block's extra state, such as `{ inputs: [...] }`. */
export const readSlotNames = (state: unknown, key: string): string[] => {
  const names = (state as Record<string, unknown> | null)?.[key];

  return Array.isArray(names)
    ? names.filter((name): name is string => typeof name === "string")
    : [];
};
