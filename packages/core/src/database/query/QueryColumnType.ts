import type { Column } from "../schema/Schema";

/** A column's type as a query sees it: `id` is the automatic id column. */
export type QueryColumnType = Column["type"] | "id";
