/** A row that breaks one of the schema's rules. */
export type DataProblem = {
  table: string;
  id: number;
  column: string;
  message: string;
};
