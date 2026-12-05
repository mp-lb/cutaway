import * as Blockly from "blockly";
import { starterWorkspace } from "@mp-lb/cutaway-core";

/** Loads saved blocks, falling back to the example if they can't be read. */
export const loadWorkspace = (
  workspace: Blockly.WorkspaceSvg,
  state: object | undefined,
) => {
  try {
    Blockly.serialization.workspaces.load(state ?? starterWorkspace, workspace);
  } catch {
    workspace.clear();
    Blockly.serialization.workspaces.load(starterWorkspace, workspace);
  }
};
