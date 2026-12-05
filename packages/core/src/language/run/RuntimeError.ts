/** A problem found while running a program, pointing at the node involved. */
export class RuntimeError extends Error {
  readonly nodeId: string | undefined;

  constructor(message: string, nodeId: string | undefined) {
    super(message);
    this.name = "RuntimeError";
    this.nodeId = nodeId;
  }
}
