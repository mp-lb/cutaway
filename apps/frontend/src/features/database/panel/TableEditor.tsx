import type { Table } from "@mp-lb/cutaway-core";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { DatabaseEditor } from "../state/useDatabaseEditor";
import { ColumnEditor } from "./ColumnEditor";
import { NameField } from "./NameField";

type TableEditorProps = {
  table: Table;
  editor: DatabaseEditor;
};

/** Edits the selected table: its name and columns. */
export function TableEditor({ table, editor }: TableEditorProps) {
  const [error, setError] = useState<string>();
  const tableNames = editor.database.schema.tables.map(({ name }) => name);

  return (
    <div className="grid gap-4 p-4">
      <div className="grid gap-2">
        <h2 className="font-heading text-base font-medium">Table</h2>
        <NameField
          key={table.name}
          label="Table name"
          onCommit={(name) => editor.renameTable(table.name, name)?.message}
          value={table.name}
        />
        <p className="text-xs text-muted-foreground">
          Every row also gets an automatic id: 1, 2, 3…
        </p>
      </div>
      <div className="grid gap-2">
        <h3 className="text-sm font-medium">Columns</h3>
        {table.columns.map((column) => (
          <ColumnEditor
            column={column}
            key={column.name}
            onChange={(next) =>
              editor.updateColumn(table.name, column.name, next)
            }
            onRemove={() => editor.removeColumn(table.name, column.name)}
            table={table.name}
            tableNames={tableNames}
          />
        ))}
        <Button
          className="justify-self-start"
          onClick={() => setError(editor.addColumn(table.name)?.message)}
          size="sm"
          type="button"
          variant="outline"
        >
          <PlusIcon />
          Add column
        </Button>
      </div>
      <Button
        className="justify-self-start text-destructive"
        onClick={() => setError(editor.removeTable(table.name)?.message)}
        size="sm"
        type="button"
        variant="ghost"
      >
        <Trash2Icon />
        Remove table
      </Button>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
