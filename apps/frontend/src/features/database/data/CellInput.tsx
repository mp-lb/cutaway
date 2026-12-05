import { tableRows, type Column, type Database } from "@mp-lb/cutaway-core";
import { OptionSelect } from "@/components/OptionSelect";
import { Input } from "@/components/ui/input";
import { rowLabel } from "./rowLabel";

type CellInputProps = {
  column: Column;
  value: string;
  database: Database;
  invalid: boolean;
  onChange: (value: string) => void;
};

const none = { value: "", label: "(empty)" };

/** The form control for one column, suited to its type. */
export function CellInput({
  column,
  value,
  database,
  invalid,
  onChange,
}: CellInputProps) {
  if (column.type === "boolean") {
    return (
      <OptionSelect
        invalid={invalid}
        label={column.name}
        onChange={onChange}
        options={[
          none,
          { value: "true", label: "true" },
          { value: "false", label: "false" },
        ]}
        value={value}
      />
    );
  }

  if (column.type === "link") {
    const options = tableRows(database.data, column.table).map(({ id }) => ({
      value: String(id),
      label: rowLabel(database, column.table, id),
    }));

    return (
      <OptionSelect
        invalid={invalid}
        label={column.name}
        onChange={onChange}
        options={[none, ...options]}
        value={value}
      />
    );
  }

  return (
    <Input
      aria-invalid={invalid}
      aria-label={column.name}
      className="h-8"
      inputMode={column.type === "number" ? "decimal" : undefined}
      onChange={(event) => onChange(event.target.value)}
      value={value}
    />
  );
}
