/**
 * Thrown by a "refuse" block: the program stopping on purpose with a message
 * for the caller, such as "Only 3 slices are left".
 */
export class Refusal extends Error {
  readonly nodeId: string | undefined;

  constructor(message: string, nodeId: string | undefined) {
    super(message);
    this.name = "Refusal";
    this.nodeId = nodeId;
  }
}
