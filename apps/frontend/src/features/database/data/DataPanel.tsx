import { tableRows, type Table as TableDefinition } from "@mp-lb/cutaway-core";
import { FilterIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { DatabaseEditor } from "../state/useDatabaseEditor";
import { CellView } from "./CellView";
import { ChangeSummary } from "./ChangeSummary";
import { RowForm } from "./RowForm";
import { highlightedRows } from "./highlightedRows";

type DataPanelProps = {
  table: TableDefinition;
  editor: DatabaseEditor;
};

type FormState =
  | { mode: "closed" }
  | { mode: "add" }
  | { mode: "edit"; id: number };

/** The rows of the selected table, with ways to add, edit and delete them. */
export function DataPanel({ table, editor }: DataPanelProps) {
  const [form, setForm] = useState<FormState>({ mode: "closed" });
  const rows = tableRows(editor.database.data, table.name);
  const highlighted = highlightedRows(editor.outcome);

  const editing =
    form.mode === "edit" ? rows.find(({ id }) => id === form.id) : undefined;

  return (
    <div className="grid gap-3 px-4 pb-4">
      <div className="sticky top-0 z-10 grid gap-3 bg-background pt-4 pb-1">
        <div className="flex items-center gap-2">
          <h2 className="font-heading text-base font-medium">
            Rows in <span className="font-mono">{table.name}</span>
          </h2>
          <span className="text-sm text-muted-foreground">{rows.length}</span>
          <Button
            className="ml-auto"
            onClick={() => editor.addQuery(table.name)}
            size="sm"
            type="button"
            variant="ghost"
          >
            <FilterIcon />
            Filter or join
          </Button>
          <Button
            onClick={() => setForm({ mode: "add" })}
            size="sm"
            type="button"
            variant="outline"
          >
            <PlusIcon />
            Add row
          </Button>
        </div>
        {editor.outcome ? (
          <ChangeSummary
            onDismiss={editor.clearOutcome}
            onShowTable={(name) => editor.browse({ kind: "table", name })}
            outcome={editor.outcome}
          />
        ) : null}
      </div>
      {form.mode !== "closed" ? (
        <RowForm
          database={editor.database}
          key={form.mode === "edit" ? form.id : "add"}
          onDone={() => setForm({ mode: "closed" })}
          onSubmit={(values) =>
            editing
              ? editor.updateRow(table.name, editing.id, values)
              : editor.insertRow(table.name, values)
          }
          row={editing}
          table={table}
        />
      ) : null}
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No rows yet.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">id</TableHead>
              {table.columns.map((column) => (
                <TableHead key={column.name}>{column.name}</TableHead>
              ))}
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow
                className={cn(
                  highlighted.has(`${table.name}#${row.id}`) &&
                    "bg-amber-500/15",
                )}
                key={row.id}
              >
                <TableCell className="font-mono text-muted-foreground">
                  {row.id}
                </TableCell>
                {table.columns.map((column) => (
                  <TableCell key={column.name}>
                    <CellView
                      column={column}
                      database={editor.database}
                      value={row[column.name] ?? null}
                    />
                  </TableCell>
                ))}
                <TableCell className="text-right">
                  <Button
                    aria-label={`Edit row ${row.id}`}
                    onClick={() => setForm({ mode: "edit", id: row.id })}
                    size="icon-sm"
                    type="button"
                    variant="ghost"
                  >
                    <PencilIcon />
                  </Button>
                  <Button
                    aria-label={`Delete row ${row.id}`}
                    onClick={() => editor.deleteRow(table.name, row.id)}
                    size="icon-sm"
                    type="button"
                    variant="ghost"
                  >
                    <Trash2Icon />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
