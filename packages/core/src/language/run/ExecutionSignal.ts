import type { Value } from "../values/Value";

/** Tells the enclosing blocks to stop running, carrying the returned value. */
export type ExecutionSignal = { kind: "return"; value: Value };
