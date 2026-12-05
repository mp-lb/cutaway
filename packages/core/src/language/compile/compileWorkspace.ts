import type { Program } from "../program/Program";
import type { SerializedWorkspace } from "./SerializedWorkspace";
import { compileEndpoint } from "./compileEndpoint";

/**
 * Compiles a Blockly workspace into a program. Only endpoint blocks and the
 * blocks inside them run; loose blocks elsewhere on the canvas are ignored.
 */
export const compileWorkspace = (workspace: SerializedWorkspace): Program => {
  const variableNames = new Map(
    (workspace.variables ?? []).map((variable) => [variable.id, variable.name]),
  );

  const results = (workspace.blocks?.blocks ?? [])
    .filter((block) => block.type === "cutaway_endpoint")
    .map((block) => compileEndpoint(block, variableNames));

  const program: Program = { endpoints: [], problems: [] };
  const seenNames = new Set<string>();

  for (const { endpoint, problems } of results) {
    if (seenNames.has(endpoint.name)) {
      problems.push({
        blockId: endpoint.blockId,
        message: `Another endpoint is already called "${endpoint.name}".`,
      });
    }

    seenNames.add(endpoint.name);
    if (problems.length === 0) program.endpoints.push(endpoint);
    program.problems.push(...problems);
  }

  return program;
};
