/** Something wrong with a query, pointing at the join or filter involved. */
export type QueryProblem = {
  message: string;
  join?: number;
  filter?: number;
};
