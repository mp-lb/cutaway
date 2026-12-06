import { checkProgram } from "../dsl/checkProgram";
import type { CompileResult } from "./CompileResult";
import type { SerializedWorkspace } from "./SerializedWorkspace";
import { compileProcedure } from "./compileProcedure";

/**
 * Compiles a Blockly workspace into a DSL program. Only procedure blocks and
 * the blocks inside them count; loose blocks elsewhere on the canvas are
 * ignored.
 */
export const compileWorkspace = (
  workspace: SerializedWorkspace,
): CompileResult => {
  const variableNames = new Map(
    (workspace.variables ?? []).map((variable) => [variable.id, variable.name]),
  );

  const compiled = (workspace.blocks?.blocks ?? [])
    .filter((block) => block.type === "cutaway_procedure")
    .map((block) => compileProcedure(block, variableNames));

  const checks = checkProgram({
    procedures: compiled.map(({ procedure }) => procedure),
  });

  const result: CompileResult = { program: { procedures: [] }, problems: [] };

  checks.forEach(({ procedure, problems }, index) => {
    const allProblems = [...(compiled[index]?.problems ?? []), ...problems];

    if (allProblems.length === 0) result.program.procedures.push(procedure);
    result.problems.push(...allProblems);
  });

  return result;
};
