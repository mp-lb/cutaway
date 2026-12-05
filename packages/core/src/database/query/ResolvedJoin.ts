import type { LinkColumn } from "../schema/Schema";

/**
 * A join with its direction worked out:
 * - `forward`: a table already in the query links to the new table
 * - `back`: the new table links to a table already in the query
 */
export type ResolvedJoin = {
  direction: "forward" | "back";
  link: LinkColumn;
};
