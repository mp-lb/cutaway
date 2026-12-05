/** Splits the comma-separated inputs field of an endpoint block. */
export const parseInputNames = (text: string): string[] =>
  text
    .split(",")
    .map((name) => name.trim())
    .filter((name) => name !== "");
