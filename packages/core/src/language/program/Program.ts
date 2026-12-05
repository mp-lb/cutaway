import type { CompileProblem } from "./CompileProblem";
import type { Endpoint } from "./Endpoint";

/**
 * A compiled workspace. Endpoints with problems are left out of `endpoints`
 * and their problems are listed instead.
 */
export type Program = {
  endpoints: Endpoint[];
  problems: CompileProblem[];
};
