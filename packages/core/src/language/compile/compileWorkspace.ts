import { checkProgram } from "../dsl/checkProgram";
import type { CompileResult } from "./CompileResult";
import type { SerializedWorkspace } from "./SerializedWorkspace";
import { compileEndpoint } from "./compileEndpoint";

/**
 * Compiles a Blockly workspace into a DSL program. Only endpoint blocks and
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
    .filter((block) => block.type === "cutaway_endpoint")
    .map((block) => compileEndpoint(block, variableNames));

  const checks = checkProgram({
    endpoints: compiled.map(({ endpoint }) => endpoint),
  });

  const result: CompileResult = { program: { endpoints: [] }, problems: [] };

  checks.forEach(({ endpoint, problems }, index) => {
    const allProblems = [...(compiled[index]?.problems ?? []), ...problems];

    if (allProblems.length === 0) result.program.endpoints.push(endpoint);
    result.problems.push(...allProblems);
  });

  return result;
};
