/** Narrows a tuple when none of its items are undefined. */
export const allDefined = <T extends readonly unknown[]>(
  items: T,
): items is { [K in keyof T]: Exclude<T[K], undefined> } =>
  items.every((item) => item !== undefined);
