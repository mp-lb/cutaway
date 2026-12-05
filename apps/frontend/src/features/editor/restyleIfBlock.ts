import * as Blockly from "blockly";

const restyled = new WeakSet<object>();

/**
 * Blockly styles "if" like a logic operator. Cutaway files it under Control,
 * so give it the loop style instead.
 */
export const restyleIfBlock = () => {
  const definition = Blockly.Blocks.controls_if as
    | { init: (this: Blockly.Block) => void }
    | undefined;

  if (!definition || restyled.has(definition)) return;

  const { init } = definition;

  definition.init = function (this: Blockly.Block) {
    init.call(this);
    this.setStyle("loop_blocks");
  };

  restyled.add(definition);
};
