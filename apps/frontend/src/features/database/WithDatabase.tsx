import { Outlet } from "react-router";
import { useDatabaseEditor } from "./state/useDatabaseEditor";

/**
 * Holds the database for every page: the logic page runs procedures against
 * it, and the database views design and query it. Switching pages keeps
 * everything in place.
 */
export function WithDatabase() {
  const editor = useDatabaseEditor();

  return <Outlet context={editor} />;
}
