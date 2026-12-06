import * as Blockly from "blockly";
import { categoryBlocks } from "./categoryBlocks";
import { paletteCategories } from "./paletteCategories";
import { paletteToolbox } from "./paletteToolbox";

const variableEvents = new Set<string>([
  Blockly.Events.VAR_CREATE,
  Blockly.Events.VAR_DELETE,
  Blockly.Events.VAR_RENAME,
]);

/**
 * Runs the accordion palette on a workspace injected with `PaletteFlyout`.
 * One section is open at a time; clicking its header again closes it.
 * Returns `refresh`, for when dynamic sections (database) change.
 */
export const createPalette = (workspace: Blockly.WorkspaceSvg) => {
  let open: string | null = paletteCategories[0]?.name ?? null;

  const refresh = () =>
    workspace.updateToolbox(
      paletteToolbox(open, (category) => categoryBlocks(category, workspace)),
    );

  for (const { name } of paletteCategories) {
    workspace.registerButtonCallback(`palette:${name}`, () => {
      open = open === name ? null : name;
      refresh();
    });
  }

  workspace.addChangeListener((event: Blockly.Events.Abstract) => {
    if (variableEvents.has(event.type)) refresh();
  });

  refresh();

  return { refresh };
};
