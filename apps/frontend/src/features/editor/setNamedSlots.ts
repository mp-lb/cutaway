import * as Blockly from "blockly";

type SlottedBlock = Blockly.Block & { slotNames?: string[] };

/**
 * Gives a block one labelled value slot per name, such as `INPUT_flavour`.
 * Slots that stay keep whatever is plugged into them.
 */
export const setNamedSlots = (
  block: SlottedBlock,
  prefix: string,
  names: string[],
) => {
  const current = block.slotNames ?? [];

  for (const name of current) {
    if (!names.includes(name)) block.removeInput(`${prefix}${name}`);
  }

  for (const name of names) {
    if (!block.getInput(`${prefix}${name}`)) {
      block
        .appendValueInput(`${prefix}${name}`)
        .setAlign(Blockly.inputs.Align.RIGHT)
        .appendField(name);
    }

    block.moveInputBefore(`${prefix}${name}`, null);
  }

  block.slotNames = names;
};
