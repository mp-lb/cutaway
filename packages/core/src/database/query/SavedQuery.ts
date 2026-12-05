import type { Query } from "./Query";

/**
 * A query with a name, saved so it can be run again, like a prepared
 * statement. Names follow the same rules as table names.
 */
export type SavedQuery = { name: string; query: Query };
