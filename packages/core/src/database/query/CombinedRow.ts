import type { Row } from "../data/Data";

/** One row of a query while it runs: a row (or nothing) from each table. */
export type CombinedRow = Record<string, Row | null>;
