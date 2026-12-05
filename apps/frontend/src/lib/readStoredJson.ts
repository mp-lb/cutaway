/** A JSON value saved in this browser, if there is one and it can be read. */
export const readStoredJson = (key: string): unknown => {
  try {
    const stored = localStorage.getItem(key);

    return stored ? (JSON.parse(stored) as unknown) : undefined;
  } catch {
    return undefined;
  }
};
