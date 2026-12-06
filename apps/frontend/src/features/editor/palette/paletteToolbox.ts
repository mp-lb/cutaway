import type * as Blockly from "blockly";
import type { PaletteCategory } from "./PaletteCategory";
import { headerClass } from "./headerClass";
import { paletteCategories } from "./paletteCategories";

/**
 * The palette as an accordion: a header button per category, with the open
 * category's blocks under its header.
 */
export const paletteToolbox = (
  open: string | null,
  blocksFor: (category: PaletteCategory) => object[],
) =>
  ({
    kind: "flyoutToolbox",
    contents: paletteCategories.flatMap((category) => [
      {
        kind: "button",
        text: `${category.name === open ? "▾" : "▸"}  ${category.name}`,
        callbackkey: `palette:${category.name}`,
        "web-class": `cutawayPaletteHeader ${headerClass(category.name)}`,
      },
      ...(category.name === open ? blocksFor(category) : []),
      { kind: "sep", gap: 16 },
    ]),
  }) as Blockly.utils.toolbox.ToolboxDefinition;
