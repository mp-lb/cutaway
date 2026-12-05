import type { Column, ChangeFailure, DeleteRule } from "@mp-lb/cutaway-core";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";
import { OptionSelect } from "@/components/OptionSelect";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { NameField } from "./NameField";
import { changeColumnType } from "./changeColumnType";
import { columnTypeOptions } from "./columnTypeOptions";
import { deleteRuleOptions } from "./deleteRuleOptions";

type ColumnEditorProps = {
  table: string;
  column: Column;
  tableNames: string[];
  onChange: (column: Column) => ChangeFailure | undefined;
  onRemove: () => ChangeFailure | undefined;
};

/** Edits one column: name, type, link settings and rules. */
export function ColumnEditor({
  table,
  column,
  tableNames,
  onChange,
  onRemove,
}: ColumnEditorProps) {
  const [error, setError] = useState<string>();
  const key = `${table}-${column.name}`;
  const apply = (next: Column) => setError(onChange(next)?.message);

  return (
    <div className="grid gap-3 rounded-xl border p-3">
      <div className="flex items-start gap-2">
        <NameField
          key={column.name}
          className="flex-1"
          label="Column name"
          onCommit={(name) => onChange({ ...column, name })?.message}
          value={column.name}
        />
        <Button
          aria-label={`Remove ${column.name}`}
          onClick={() => setError(onRemove()?.message)}
          size="icon"
          type="button"
          variant="ghost"
        >
          <Trash2Icon />
        </Button>
      </div>
      <OptionSelect
        label="Type"
        onChange={(type) =>
          apply(changeColumnType(column, type, tableNames[0] ?? table))
        }
        options={columnTypeOptions}
        value={column.type}
      />
      {column.type === "link" ? (
        <div className="grid gap-2 rounded-lg bg-muted/50 p-2">
          <Label className="text-xs text-muted-foreground">Links to</Label>
          <OptionSelect
            label="Links to"
            onChange={(target) => apply({ ...column, table: target })}
            options={tableNames.map((name) => ({ value: name, label: name }))}
            value={column.table}
          />
          <Label className="text-xs text-muted-foreground">
            If the linked row is deleted
          </Label>
          <OptionSelect
            label="If the linked row is deleted"
            onChange={(rule) =>
              apply({ ...column, onDelete: rule as DeleteRule })
            }
            options={deleteRuleOptions}
            value={column.onDelete}
          />
        </div>
      ) : null}
      <div className="flex gap-4">
        {(["required", "unique"] as const).map((rule) => (
          <Label
            className="flex items-center gap-2 text-sm font-normal"
            htmlFor={`${key}-${rule}`}
            key={rule}
          >
            <Checkbox
              checked={column[rule]}
              id={`${key}-${rule}`}
              onCheckedChange={(checked) =>
                apply({ ...column, [rule]: checked === true })
              }
            />
            {rule === "required" ? "Required" : "Unique"}
          </Label>
        ))}
      </div>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
