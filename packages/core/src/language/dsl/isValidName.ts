/**
 * Procedure and input names become function and tool names, so they are
 * limited to letters, digits and underscores, starting with a letter.
 */
export const isValidName = (name: string): boolean =>
  /^[A-Za-z][A-Za-z0-9_]{0,63}$/.test(name);
