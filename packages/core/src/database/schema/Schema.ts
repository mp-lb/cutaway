/** The kinds of value a plain column can hold. */
export const valueColumnTypes = ["number", "text", "boolean"] as const;

export type ValueColumnType = (typeof valueColumnTypes)[number];

/**
 * What happens to rows that link to a row when that row is deleted:
 * - `block`: the delete is refused while anything links to it
 * - `cascade`: the linking rows are deleted too
 * - `clear`: the linking rows stay, with the link emptied
 */
export const deleteRules = ["block", "cascade", "clear"] as const;

export type DeleteRule = (typeof deleteRules)[number];

type ColumnBase = {
  name: string;
  /** Every row must have a value. */
  required: boolean;
  /** No two rows can have the same value. */
  unique: boolean;
};

export type ValueColumn = ColumnBase & { type: ValueColumnType };

/** A column holding the id of a row in another (or the same) table. */
export type LinkColumn = ColumnBase & {
  type: "link";
  table: string;
  onDelete: DeleteRule;
};

export type Column = ValueColumn | LinkColumn;

/**
 * A table. Every table also has an automatic `id` column holding whole
 * numbers (1, 2, 3…), which is what link columns point at.
 */
export type Table = {
  name: string;
  columns: Column[];
};

/** A database design: its tables, columns and links. */
export type Schema = {
  tables: Table[];
};
