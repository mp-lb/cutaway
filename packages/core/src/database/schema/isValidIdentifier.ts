/**
 * Table and column names: lowercase letters, digits and underscores, starting
 * with a letter, as is conventional in databases.
 */
export const isValidIdentifier = (name: string): boolean =>
  /^[a-z][a-z0-9_]{0,62}$/.test(name);
