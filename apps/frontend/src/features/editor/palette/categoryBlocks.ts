import * as Blockly from "blockly";
import { currentCatalog } from "../currentCatalog";
import { databaseFlyout } from "../databaseFlyout";
import type { PaletteCategory } from "./PaletteCategory";

/** The blocks a category shows, building the dynamic ones (variables, database) now. */
export const categoryBlocks = (
  category: PaletteCategory,
  workspace: Blockly.WorkspaceSvg,
): object[] => {
  switch (category.custom) {
    case "VARIABLE":
      return Blockly.Variables.flyoutCategory(workspace);
    case "CUTAWAY_DATABASE":
      return databaseFlyout(currentCatalog.get());
    default:
      return [...(category.contents ?? [])];
  }
};
