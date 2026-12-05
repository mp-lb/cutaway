import * as Blockly from "blockly";
import { blockColours } from "@mp-lb/cutaway-core";

const fontStyle = { family: "'DM Sans Variable', sans-serif", size: 12 };

const style = (colourPrimary: string) => ({ colourPrimary });

/**
 * Block colours by Blockly style name. Blockly's built-in styles are remapped
 * so built-in blocks match the toolbox category they sit in.
 */
const blockStyles = {
  endpoint_blocks: style(blockColours.endpoints),
  output_blocks: style(blockColours.output),
  loop_blocks: style(blockColours.control),
  logic_blocks: style(blockColours.operators),
  math_blocks: style(blockColours.operators),
  text_blocks: style(blockColours.operators),
  variable_blocks: style(blockColours.variables),
  variable_dynamic_blocks: style(blockColours.variables),
  list_blocks: style(blockColours.lists),
};

/** Blockly themes that match the app's light and dark colours. */
export const blocklyThemes = {
  light: Blockly.Theme.defineTheme("cutaway-light", {
    name: "cutaway-light",
    base: Blockly.Themes.Classic,
    fontStyle,
    blockStyles,
    componentStyles: {
      workspaceBackgroundColour: "#fafafa",
      toolboxBackgroundColour: "#ffffff",
      toolboxForegroundColour: "#262626",
      flyoutBackgroundColour: "#f0f0f0",
      flyoutForegroundColour: "#262626",
      flyoutOpacity: 0.95,
      scrollbarColour: "#a3a3a3",
      insertionMarkerColour: "#000000",
    },
  }),
  dark: Blockly.Theme.defineTheme("cutaway-dark", {
    name: "cutaway-dark",
    base: Blockly.Themes.Classic,
    fontStyle,
    blockStyles,
    componentStyles: {
      workspaceBackgroundColour: "#171717",
      toolboxBackgroundColour: "#0a0a0a",
      toolboxForegroundColour: "#e5e5e5",
      flyoutBackgroundColour: "#262626",
      flyoutForegroundColour: "#e5e5e5",
      flyoutOpacity: 0.95,
      scrollbarColour: "#525252",
      insertionMarkerColour: "#ffffff",
    },
  }),
};
