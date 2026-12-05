import type { Value } from "../values/Value";
import type { RunOptions } from "../run/runEndpoint";
import type { SerializedBlock } from "../compile/SerializedWorkspace";
import { compileWorkspace } from "../compile/compileWorkspace";
import { runEndpoint } from "../run/runEndpoint";
import { workspace } from "./testBlocks";

/** Compiles one endpoint and calls it, failing loudly on compile problems. */
export const runProgram = (
  endpointBlock: SerializedBlock,
  variables: string[] = [],
  args: Record<string, Value> = {},
  options?: RunOptions,
) => {
  const program = compileWorkspace(workspace([endpointBlock], variables));

  if (program.problems.length > 0) {
    throw new Error(`Compile problems: ${JSON.stringify(program.problems)}`);
  }

  const name = program.endpoints[0]?.name ?? "";

  return runEndpoint(program, name, args, options);
};
