/** Actions the rest of the page can ask the block editor to perform. */
export type BlockEditorHandle = {
  showBlock: (blockId: string) => void;
};
