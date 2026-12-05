import type { Expression } from "../program/Expression";
import type { Statement } from "../program/Statement";

/**
 * Helpers handed to each block compiler for compiling the blocks plugged into
 * it. Missing values are reported as problems and come back as undefined.
 */
export type CompileTools = {
  value: (inputName: string, label: string) => Expression | undefined;
  optionalValue: (inputName: string) => Expression | undefined;
  statements: (inputName: string) => Statement[];
  variable: (fieldName: string) => string | undefined;
};
