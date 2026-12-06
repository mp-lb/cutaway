import * as Blockly from "blockly";
import type { SerializedWorkspace } from "@mp-lb/cutaway-core";
import { nextFrame } from "./nextFrame";

const gap = 48;

/**
 * Loads a workspace one top-level block at a time, letting the browser paint
 * in between, so the page shows straight away and blocks fill in. With
 * `stack`, blocks are lined up in a column (for the example, which has no
 * positions). Stops early, returning false, once `cancelled` says so.
 */
export const appendGradually = async (
  workspace: Blockly.WorkspaceSvg,
  { blocks, ...rest }: SerializedWorkspace,
  { stack, cancelled }: { stack: boolean; cancelled: () => boolean },
): Promise<boolean> => {
  workspace.clear();
  Blockly.serialization.workspaces.load(rest, workspace, { recordUndo: false });

  let y = gap;

  for (const state of blocks?.blocks ?? []) {
    await nextFrame();
    if (cancelled()) return false;

    // Blocks on a rendered workspace are always BlockSvg.
    const block = Blockly.serialization.blocks.append(state, workspace, {
      recordUndo: false,
    }) as Blockly.BlockSvg;

    if (stack) {
      block.moveTo(new Blockly.utils.Coordinate(gap, y));
      y += block.getHeightWidth().height + gap;
    }
  }

  workspace.clearUndo();

  return true;
};
