import { createContext } from "react";
import type { DatabaseEditor } from "./useDatabaseEditor";

/** The database editor shared by every page, provided by `AppLayout`. */
export const DatabaseEditorContext = createContext<DatabaseEditor | null>(null);
