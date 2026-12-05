/**
 * The parts of Blockly's JSON workspace format the compiler reads. The
 * compiler only depends on this data shape, not on Blockly itself.
 */
export type SerializedConnection = {
  block?: SerializedBlock;
  shadow?: SerializedBlock;
};

export type SerializedBlock = {
  type: string;
  id: string;
  fields?: Record<string, unknown>;
  inputs?: Record<string, SerializedConnection>;
  next?: SerializedConnection;
  extraState?: unknown;
  /** Canvas position, only on top-level blocks. */
  x?: number;
  y?: number;
};

export type SerializedVariable = {
  id: string;
  name: string;
};

export type SerializedWorkspace = {
  blocks?: { languageVersion?: number; blocks?: SerializedBlock[] };
  variables?: SerializedVariable[];
};
