import type { ExpectedCall } from "./exampleSchema";

/** A short label for a test, like `add({"a":1,"b":2}) → 3`. */
export const describeCall = (call: ExpectedCall): string => {
  const outcome =
    call.error === undefined
      ? JSON.stringify(call.returns)
      : `error "${call.error}"`;

  return `${call.procedure}(${JSON.stringify(call.input)}) → ${outcome}`;
};
