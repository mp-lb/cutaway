import { checkQuery, tableRows } from "@mp-lb/cutaway-core";
import { CircleAlertIcon, FilterIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tableColour } from "../canvas/tableColour";
import type { Browsing } from "../state/DatabaseEditorState";
import type { DatabaseEditor } from "../state/useDatabaseEditor";
import { SidebarItem } from "./SidebarItem";

type QuerySidebarProps = {
  editor: DatabaseEditor;
  active: Browsing | undefined;
};

/** Every table, to see all its rows, and every saved query. */
export function QuerySidebar({ editor, active }: QuerySidebarProps) {
  const { schema, data } = editor.database;
  const firstTable = schema.tables[0]?.name;

  return (
    <div className="grid gap-5 p-3">
      <div className="grid gap-1">
        <h2 className="px-2 text-xs font-medium text-muted-foreground">
          Tables
        </h2>
        {schema.tables.map((table, index) => (
          <SidebarItem
            active={active?.kind === "table" && active.name === table.name}
            key={table.name}
            onClick={() => editor.browse({ kind: "table", name: table.name })}
          >
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ background: tableColour(index) }}
            />
            <span className="truncate font-mono">{table.name}</span>
            <span className="ml-auto text-xs text-muted-foreground">
              {tableRows(data, table.name).length}
            </span>
          </SidebarItem>
        ))}
      </div>
      <div className="grid gap-1">
        <div className="flex items-center px-2">
          <h2 className="text-xs font-medium text-muted-foreground">
            Saved queries
          </h2>
          {firstTable ? (
            <Button
              aria-label="New query"
              className="ml-auto"
              onClick={() =>
                editor.addQuery(
                  active?.kind === "table" ? active.name : firstTable,
                )
              }
              size="icon-xs"
              type="button"
              variant="ghost"
            >
              <PlusIcon />
            </Button>
          ) : null}
        </div>
        {editor.queries.map(({ name, query }) => (
          <SidebarItem
            active={active?.kind === "query" && active.name === name}
            key={name}
            onClick={() => editor.browse({ kind: "query", name })}
          >
            <FilterIcon className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate font-mono">{name}</span>
            {checkQuery(schema, query).length > 0 ? (
              <CircleAlertIcon
                aria-label="Has problems"
                className="ml-auto size-3.5 shrink-0 text-destructive"
              />
            ) : null}
          </SidebarItem>
        ))}
        {editor.queries.length === 0 ? (
          <p className="px-2 text-xs text-muted-foreground">
            No saved queries yet.
          </p>
        ) : null}
      </div>
    </div>
  );
}
