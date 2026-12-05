import type { ChangeFailure, Database, Row, Table } from "@mp-lb/cutaway-core";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CellInput } from "./CellInput";
import { parseCellInput } from "./parseCellInput";

type RowFormProps = {
  table: Table;
  database: Database;
  /** The row being edited, or nothing when adding a row. */
  row?: Row;
  onSubmit: (values: Record<string, unknown>) => ChangeFailure | undefined;
  onDone: () => void;
};

const initialValues = (table: Table, row: Row | undefined) =>
  Object.fromEntries(
    table.columns.map(({ name }) => {
      const value = row?.[name];

      return [name, value === null || value === undefined ? "" : String(value)];
    }),
  );

/** Adds or edits a row. The database checks the values and explains problems. */
export function RowForm({
  table,
  database,
  row,
  onSubmit,
  onDone,
}: RowFormProps) {
  const [values, setValues] = useState(() => initialValues(table, row));
  const [error, setError] = useState<ChangeFailure>();

  const submit = () => {
    const parsed: Record<string, unknown> = {};

    for (const column of table.columns) {
      const cell = parseCellInput(column, values[column.name] ?? "");

      if (!cell.ok)
        return setError({ message: cell.message, column: column.name });
      parsed[column.name] = cell.value;
    }

    const failure = onSubmit(parsed);

    setError(failure);
    if (!failure) onDone();
  };

  return (
    <form
      className="grid gap-3 rounded-xl border bg-muted/30 p-3"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <div className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3">
        {table.columns.map((column) => (
          <div className="grid gap-1" key={column.name}>
            <Label className="text-xs">
              {column.name}
              {column.required ? (
                <span className="text-destructive">*</span>
              ) : null}
            </Label>
            <CellInput
              column={column}
              database={database}
              invalid={error?.column === column.name}
              onChange={(value) =>
                setValues((current) => ({ ...current, [column.name]: value }))
              }
              value={values[column.name] ?? ""}
            />
          </div>
        ))}
      </div>
      {error ? (
        <p className="text-sm text-destructive">{error.message}</p>
      ) : null}
      <div className="flex gap-2">
        <Button size="sm" type="submit">
          {row ? `Save row ${row.id}` : "Add row"}
        </Button>
        <Button onClick={onDone} size="sm" type="button" variant="ghost">
          Cancel
        </Button>
      </div>
    </form>
  );
}
