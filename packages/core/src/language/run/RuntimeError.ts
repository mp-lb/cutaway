/** A problem found while running a program, pointing at the block involved. */
export class RuntimeError extends Error {
  readonly blockId: string;

  constructor(message: string, blockId: string) {
    super(message);
    this.name = "RuntimeError";
    this.blockId = blockId;
  }
}
