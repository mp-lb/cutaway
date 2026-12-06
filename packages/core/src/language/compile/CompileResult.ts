import type { Problem } from "../dsl/Problem";
import type { Program } from "../dsl/Program";

/**
 * A compiled workspace. Procedures with problems are left out of `program`
 * and their problems are listed instead.
 */
export type CompileResult = {
  program: Program;
  problems: Problem[];
};
