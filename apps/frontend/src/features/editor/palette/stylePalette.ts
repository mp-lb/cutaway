import * as Blockly from "blockly";
import { headerClass } from "./headerClass";
import { paletteCategories } from "./paletteCategories";

let styled = false;

/**
 * Makes the accordion headers big, roomy buttons in their category's colour.
 * The rest of the palette's styles are in index.css.
 */
export const stylePalette = () => {
  if (styled) return;
  styled = true;

  // Blockly sizes buttons from these, so they're set before any are drawn.
  Blockly.FlyoutButton.TEXT_MARGIN_X = 18;
  Blockly.FlyoutButton.TEXT_MARGIN_Y = 10;
  Blockly.FlyoutButton.BORDER_RADIUS = 12;

  const style = document.createElement("style");

  style.textContent = paletteCategories
    .map(
      ({ name, colour }) =>
        `.${headerClass(name)} .blocklyFlyoutButtonBackground { fill: ${colour}; }`,
    )
    .join("\n");

  document.head.append(style);
};
