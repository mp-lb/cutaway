import { useOutletContext } from "react-router";
import type { DatabaseEditor } from "./useDatabaseEditor";

/** The database editor shared by the database views. */
export const useEditor = () => useOutletContext<DatabaseEditor>();
