import { findTable } from "@mp-lb/cutaway-core";
import {
  DicesIcon,
  EraserIcon,
  LayoutGridIcon,
  PlusIcon,
  RotateCcwIcon,
} from "lucide-react";
import { useMemo } from "react";
import { AppShell } from "@/components/app-shell/AppShell";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SchemaCanvas } from "./canvas/SchemaCanvas";
import { DataPanel } from "./data/DataPanel";
import { highlightedTables } from "./data/highlightedTables";
import { DatabaseHelp } from "./panel/DatabaseHelp";
import { TableEditor } from "./panel/TableEditor";
import { useDatabaseEditor } from "./state/useDatabaseEditor";

/** The database page: the design as a diagram, the selected table and its rows. */
export function DatabasePage() {
  const editor = useDatabaseEditor();

  const table = editor.selected
    ? findTable(editor.database.schema, editor.selected)
    : undefined;

  const highlighted = useMemo(
    () => highlightedTables(editor.outcome),
    [editor.outcome],
  );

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
            onClick={editor.regenerateData}
            size="sm"
            type="button"
            variant="ghost"
          >
            <DicesIcon />
            New sample data
          </Button>
          <Button
            onClick={editor.clearData}
            size="sm"
            type="button"
            variant="ghost"
          >
            <EraserIcon />
            Clear data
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
    >
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <main className="min-h-[50dvh] flex-1 md:min-h-0">
            <SchemaCanvas
              database={editor.database}
              highlighted={highlighted}
              layout={editor.layout}
              onMove={editor.moveTable}
              onSelect={editor.select}
              selected={editor.selected}
            />
          </main>
          <section className="min-h-0 border-t md:h-[40%]">
            <ScrollArea className="h-full">
              {table ? (
                <DataPanel editor={editor} key={table.name} table={table} />
              ) : (
                <p className="p-4 text-sm text-muted-foreground">
                  Select a table to see its rows.
                </p>
              )}
            </ScrollArea>
          </section>
        </div>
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
