import { Outlet } from "react-router";
import { useDatabaseEditor } from "./state/useDatabaseEditor";

/**
 * Holds the database for both of its views, design and query, so switching
 * between them keeps everything in place.
 */
export function DatabaseSection() {
  const editor = useDatabaseEditor();

  return <Outlet context={editor} />;
}
