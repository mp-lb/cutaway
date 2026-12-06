import { checkProcedure } from "./checkProcedure";
import type { Procedure } from "./Procedure";
import type { Problem } from "./Problem";
import type { Program } from "./Program";

export type ProcedureCheck = {
  procedure: Procedure;
  problems: Problem[];
};

/** Checks every procedure, including that no two share a name. */
export const checkProgram = (program: Program): ProcedureCheck[] => {
  const seen = new Set<string>();

  return program.procedures.map((procedure) => {
    const problems = checkProcedure(procedure);

    if (seen.has(procedure.name)) {
      problems.push({
        nodeId: procedure.id,
        message: `Another procedure is already called "${procedure.name}".`,
      });
    }

    seen.add(procedure.name);

    return { procedure, problems };
  });
};
