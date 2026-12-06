import * as Blockly from "blockly";
import { cutawayBlockDefinitions } from "@mp-lb/cutaway-core";
import { defineDatabaseBlocks } from "./defineDatabaseBlocks";
import { restyleIfBlock } from "./restyleIfBlock";

/**
 * Registers Cutaway's blocks with Blockly, once per page. Also removes
 * "Disable block" from the context menu, because the compiler doesn't skip
 * disabled blocks.
 */
export const registerBlocks = () => {
  const missing = cutawayBlockDefinitions.filter(
    ({ type }) => !Blockly.Blocks[type],
  );

  if (missing.length > 0) Blockly.common.defineBlocksWithJsonArray(missing);

  defineDatabaseBlocks();

  restyleIfBlock();

  const { registry } = Blockly.ContextMenuRegistry;

  if (registry.getItem("blockDisable")) registry.unregister("blockDisable");
};
