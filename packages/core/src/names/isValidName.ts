/**
 * Names of tables, columns, saved queries, procedures and inputs are plain
 * words, like "cake items": letters and numbers, separated by single spaces,
 * starting with a letter. Underscores are allowed too, for people used to
 * code-style names. The SQL view turns names into code-style ones.
 */
export const isValidName = (name: string): boolean =>
  name.length <= 64 && /^[A-Za-z][A-Za-z0-9_]*( [A-Za-z0-9_]+)*$/.test(name);
