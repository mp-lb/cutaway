/** Saves a JSON value in this browser, or removes it. Saving is best effort. */
export const writeStoredJson = (key: string, value: unknown) => {
  try {
    if (value === undefined) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Storage can be full or blocked; the app keeps working without it.
  }
};
