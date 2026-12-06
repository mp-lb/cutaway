/**
 * A value a Cutaway program can work with. Lists hold other values. Rows come
 * from the database: each column's value by name.
 */
export type Value = number | string | boolean | null | Value[] | ValueRow;

export type ValueRow = { readonly [column: string]: Value };
