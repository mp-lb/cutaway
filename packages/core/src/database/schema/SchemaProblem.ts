/** Something wrong with a schema, pointing at the table (and column) involved. */
export type SchemaProblem = {
  table?: string;
  column?: string;
  message: string;
};
