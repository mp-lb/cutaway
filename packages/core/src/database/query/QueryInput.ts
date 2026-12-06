import type { ValueColumnType } from "../schema/Schema";

/** A value a query needs each time it runs. */
export type QueryInput = { name: string; type: ValueColumnType };
