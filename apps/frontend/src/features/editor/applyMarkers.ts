import type * as Blockly from "blockly";

/** Shows a warning icon on each block with a problem and clears the rest. */
export const applyMarkers = (
  workspace: Blockly.WorkspaceSvg,
  markers: ReadonlyMap<string, string>,
) => {
  for (const block of workspace.getAllBlocks(false)) {
    block.setWarningText(markers.get(block.id) ?? null);
  }
};
