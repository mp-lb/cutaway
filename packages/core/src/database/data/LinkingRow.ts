import type { LinkColumn } from "../schema/Schema";
import type { RowRef } from "./RowRef";

/** A row whose link column points at another row. */
export type LinkingRow = RowRef & {
  column: LinkColumn;
  target: RowRef;
};
