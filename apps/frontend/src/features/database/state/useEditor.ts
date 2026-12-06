import { useOutletContext } from "react-router";
import type { DatabaseEditor } from "./useDatabaseEditor";

/** The database editor shared by every page. */
export const useEditor = () => useOutletContext<DatabaseEditor>();
