import type { Database } from "./Data";
import type { ChangeFailure } from "./ChangeResult";
import { findDataProblems } from "./findDataProblems";

/** The first rule a row breaks, if any, as a change failure. */
export const firstProblemFor = (
  database: Database,
  table: string,
  id: number,
): ChangeFailure | undefined => {
  const problem = findDataProblems(database).find(
    (found) => found.table === table && found.id === id,
  );

  return problem && { message: problem.message, column: problem.column };
};
