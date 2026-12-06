import { useState } from "react";
import { Outlet, useMatch } from "react-router";
import { DatabaseEditorContext } from "@/features/database/state/DatabaseEditorContext";
import { useDatabaseEditor } from "@/features/database/state/useDatabaseEditor";
import { LogicPage } from "@/features/logic/LogicPage";

/**
 * Holds what every page shares: the database, and the logic page. Building
 * the block editor is slow, so once opened it stays mounted (hidden) while
 * you're on the database pages, and coming back is instant.
 */
export function AppLayout() {
  const editor = useDatabaseEditor();
  const onLogic = useMatch("/") !== null;
  const [logicOpened, setLogicOpened] = useState(onLogic);

  if (onLogic && !logicOpened) setLogicOpened(true);

  return (
    <DatabaseEditorContext value={editor}>
      {logicOpened ? (
        <div className={onLogic ? undefined : "hidden"}>
          <LogicPage active={onLogic} />
        </div>
      ) : null}
      {onLogic ? null : <Outlet />}
    </DatabaseEditorContext>
  );
}
