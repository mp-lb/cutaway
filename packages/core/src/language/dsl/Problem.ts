/** Something wrong with a program that stops a procedure from running. */
export type Problem = {
  /** The node (and so the block) the problem is about, when known. */
  nodeId?: string;
  message: string;
};
