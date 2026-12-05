import { findTable } from "@mp-lb/cutaway-core";
import { DicesIcon, EraserIcon } from "lucide-react";
import { AppShell } from "@/components/app-shell/AppShell";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DatabaseTabs } from "./DatabaseTabs";
import { DataPanel } from "./data/DataPanel";
import { QueryEditor } from "./query/QueryEditor";
import { QuerySidebar } from "./query/QuerySidebar";
import { resolveBrowsing } from "./query/resolveBrowsing";
import { useEditor } from "./state/useEditor";

/** Querying the data: browse each table's rows, or build saved queries. */
export function QueryView() {
  const editor = useEditor();
  const { schema } = editor.database;
  const active = resolveBrowsing(schema, editor.queries, editor.browsing);

  const table =
    active?.kind === "table" ? findTable(schema, active.name) : undefined;

  const saved =
    active?.kind === "query"
      ? editor.queries.find(({ name }) => name === active.name)
      : undefined;

  return (
    <AppShell
      actions={
        <>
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
        </>
      }
      tabs={<DatabaseTabs />}
    >
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <aside className="min-h-0 border-b md:w-64 md:flex-none md:border-r md:border-b-0">
          <ScrollArea className="h-full">
            <QuerySidebar active={active} editor={editor} />
          </ScrollArea>
        </aside>
        <main className="min-h-0 min-w-0 flex-1">
          <ScrollArea className="h-full">
            {table ? (
              <DataPanel editor={editor} key={table.name} table={table} />
            ) : saved ? (
              <QueryEditor editor={editor} key={saved.name} saved={saved} />
            ) : (
              <p className="p-4 text-sm text-muted-foreground">
                There are no tables yet. Add one in Design.
              </p>
            )}
          </ScrollArea>
        </main>
      </div>
    </AppShell>
  );
}
