import {
  compileWorkspace,
  type RunResult,
  type SerializedWorkspace,
} from "@mp-lb/cutaway-core";
import { RotateCcwIcon } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";
import { AppShell } from "@/components/app-shell/AppShell";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useEditor } from "@/features/database/state/useEditor";
import { BlockEditor } from "@/features/editor/BlockEditor";
import type { BlockEditorHandle } from "@/features/editor/BlockEditorHandle";
import { buildDatabaseCatalog } from "@/features/editor/buildDatabaseCatalog";
import { readStoredWorkspace } from "@/features/editor/readStoredWorkspace";
import { writeStoredWorkspace } from "@/features/editor/writeStoredWorkspace";
import { RunPanel } from "@/features/runner/RunPanel";
import { buildMarkers } from "./buildMarkers";

type LogicPageProps = {
  /** False while the page is hidden behind another page. */
  active: boolean;
};

/** The logic page: the block editor beside a panel for calling its procedures. */
export function LogicPage({ active }: LogicPageProps) {
  const editorRef = useRef<BlockEditorHandle>(null);
  const database = useEditor();
  const [initialState, setInitialState] = useState(readStoredWorkspace);
  const [editorKey, setEditorKey] = useState(0);
  const [workspace, setWorkspace] = useState<SerializedWorkspace>({});
  const [result, setResult] = useState<RunResult>();
  const compiled = useMemo(() => compileWorkspace(workspace), [workspace]);

  const catalog = useMemo(
    () => buildDatabaseCatalog(database.database, database.queries),
    [database.database, database.queries],
  );

  const markers = useMemo(
    () => buildMarkers(compiled, result),
    [compiled, result],
  );

  const handleChange = useCallback((state: SerializedWorkspace) => {
    setWorkspace(state);
    writeStoredWorkspace(state);
  }, []);

  // The example blocks need the example tables and queries, so both reset.
  const resetExample = () => {
    database.reset();
    writeStoredWorkspace(undefined);
    setInitialState(undefined);
    setResult(undefined);
    setEditorKey((key) => key + 1);
  };

  const showBlock = (blockId: string) => editorRef.current?.showBlock(blockId);

  return (
    <AppShell
      actions={
        <Button onClick={resetExample} size="sm" type="button" variant="ghost">
          <RotateCcwIcon />
          Reset example
        </Button>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <main className="min-h-[60dvh] flex-1 md:min-h-0">
          <BlockEditor
            active={active}
            catalog={catalog}
            initialState={initialState}
            key={editorKey}
            markers={markers}
            onChange={handleChange}
            ref={editorRef}
          />
        </main>
        <aside className="min-h-0 min-w-0 border-t md:w-96 md:flex-none md:border-t-0 md:border-l">
          <ScrollArea className="h-full">
            <RunPanel
              database={database.database}
              onDatabaseChange={database.applyDatabase}
              queries={database.queries}
              onResult={setResult}
              onShowBlock={showBlock}
              compiled={compiled}
              result={result}
            />
          </ScrollArea>
        </aside>
      </div>
    </AppShell>
  );
}
