import {
  compileWorkspace,
  type RunResult,
  type SerializedWorkspace,
} from "@mp-lb/cutaway-core";
import { RotateCcwIcon } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BlockEditor } from "@/features/editor/BlockEditor";
import type { BlockEditorHandle } from "@/features/editor/BlockEditorHandle";
import { readStoredWorkspace } from "@/features/editor/readStoredWorkspace";
import { writeStoredWorkspace } from "@/features/editor/writeStoredWorkspace";
import { RunPanel } from "@/features/runner/RunPanel";
import { useIsDarkMode } from "@/hooks/useIsDarkMode";
import { buildMarkers } from "./buildMarkers";

/** The block editor beside a panel for calling the endpoints it defines. */
export function Playground() {
  const editorRef = useRef<BlockEditorHandle>(null);
  const [initialState, setInitialState] = useState(readStoredWorkspace);
  const [editorKey, setEditorKey] = useState(0);
  const [workspace, setWorkspace] = useState<SerializedWorkspace>({});
  const [result, setResult] = useState<RunResult>();
  const dark = useIsDarkMode();
  const compiled = useMemo(() => compileWorkspace(workspace), [workspace]);

  const markers = useMemo(
    () => buildMarkers(compiled, result),
    [compiled, result],
  );

  const handleChange = useCallback((state: SerializedWorkspace) => {
    setWorkspace(state);
    writeStoredWorkspace(state);
  }, []);

  const resetExample = () => {
    writeStoredWorkspace(undefined);
    setInitialState(undefined);
    setResult(undefined);
    setEditorKey((key) => key + 1);
  };

  const showBlock = (blockId: string) => editorRef.current?.showBlock(blockId);

  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      <header className="flex items-center justify-between border-b px-4 py-2">
        <h1 className="font-heading text-lg font-medium">Cutaway 🍰</h1>
        <Button onClick={resetExample} size="sm" type="button" variant="ghost">
          <RotateCcwIcon />
          Reset example
        </Button>
      </header>
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <main className="min-h-[60dvh] flex-1 md:min-h-0">
          <BlockEditor
            dark={dark}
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
              onResult={setResult}
              onShowBlock={showBlock}
              compiled={compiled}
              result={result}
            />
          </ScrollArea>
        </aside>
      </div>
    </div>
  );
}
