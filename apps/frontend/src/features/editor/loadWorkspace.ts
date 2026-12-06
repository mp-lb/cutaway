import * as Blockly from "blockly";
import { starterWorkspace } from "@mp-lb/cutaway-core";
import { stackTopBlocks } from "./stackTopBlocks";

const loadStarter = (workspace: Blockly.WorkspaceSvg) => {
  workspace.clear();
  Blockly.serialization.workspaces.load(starterWorkspace, workspace);
  stackTopBlocks(workspace);
};

/** Loads saved blocks, falling back to the example if they can't be read. */
export const loadWorkspace = (
  workspace: Blockly.WorkspaceSvg,
  state: object | undefined,
) => {
  if (!state) return loadStarter(workspace);

  try {
    Blockly.serialization.workspaces.load(state, workspace);
  } catch {
    loadStarter(workspace);
  }
};
