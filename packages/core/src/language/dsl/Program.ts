import type { Endpoint } from "./Endpoint";

/**
 * A Cutaway program in its JSON form. The block editor produces these, and
 * the interpreter runs them. See docs/internals/dsl.md.
 */
export type Program = {
  endpoints: Endpoint[];
};
