import type * as Blockly from "blockly";

const gap = 48;

/** Lines the top-level blocks up in a column, each below the last. */
export const stackTopBlocks = (workspace: Blockly.WorkspaceSvg) => {
  let y = gap;

  for (const block of workspace.getTopBlocks(false)) {
    const { x, y: current } = block.getRelativeToSurfaceXY();

    block.moveBy(gap - x, y - current);
    y += block.getHeightWidth().height + gap;
  }
};
