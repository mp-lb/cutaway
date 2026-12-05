import { findTable } from "@mp-lb/cutaway-core";
import { LayoutGridIcon, PlusIcon, RotateCcwIcon } from "lucide-react";
import { AppShell } from "@/components/app-shell/AppShell";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DatabaseTabs } from "./DatabaseTabs";
import { SchemaCanvas } from "./canvas/SchemaCanvas";
import { DatabaseHelp } from "./panel/DatabaseHelp";
import { TableEditor } from "./panel/TableEditor";
import { useEditor } from "./state/useEditor";

/** Designing the database: tables as a diagram, and the selected table. */
export function DesignView() {
  const editor = useEditor();

  const table = editor.selected
    ? findTable(editor.database.schema, editor.selected)
    : undefined;

  return (
    <AppShell
      actions={
        <>
          <Button
            onClick={editor.addTable}
            size="sm"
            type="button"
            variant="ghost"
          >
            <PlusIcon />
            Add table
          </Button>
          <Button
            onClick={editor.tidyLayout}
            size="sm"
            type="button"
            variant="ghost"
          >
            <LayoutGridIcon />
            Tidy
          </Button>
          <Button
            onClick={editor.reset}
            size="sm"
            type="button"
            variant="ghost"
          >
            <RotateCcwIcon />
            Reset example
          </Button>
        </>
      }
      tabs={<DatabaseTabs />}
    >
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <main className="min-h-[50dvh] min-w-0 flex-1 md:min-h-0">
          <SchemaCanvas
            database={editor.database}
            layout={editor.layout}
            onMove={editor.moveTable}
            onSelect={editor.select}
            selected={editor.selected}
          />
        </main>
        <aside className="min-h-0 min-w-0 border-t md:w-96 md:flex-none md:border-t-0 md:border-l">
          <ScrollArea className="h-full">
            {table ? (
              <TableEditor editor={editor} key={table.name} table={table} />
            ) : (
              <DatabaseHelp onAddTable={editor.addTable} />
            )}
          </ScrollArea>
        </aside>
      </div>
    </AppShell>
  );
}
