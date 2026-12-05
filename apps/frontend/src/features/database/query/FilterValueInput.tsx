import type { CellValue, QueryColumnType } from "@mp-lb/cutaway-core";
import { OptionSelect } from "@/components/OptionSelect";
import { Input } from "@/components/ui/input";
import { FilterNumberInput } from "./FilterNumberInput";

type FilterValueInputProps = {
  type: QueryColumnType;
  value: CellValue;
  onChange: (value: CellValue) => void;
};

const booleanOptions = [
  { value: "true", label: "true" },
  { value: "false", label: "false" },
];

/** The value a filter compares with, as an input that fits the column type. */
export function FilterValueInput({
  type,
  value,
  onChange,
}: FilterValueInputProps) {
  if (type === "boolean") {
    return (
      <OptionSelect
        label="Value"
        onChange={(next) => onChange(next === "true")}
        options={booleanOptions}
        value={String(value === true)}
      />
    );
  }

  if (type === "text") {
    return (
      <Input
        aria-label="Value"
        className="h-8"
        onChange={(event) => onChange(event.target.value)}
        value={typeof value === "string" ? value : ""}
      />
    );
  }

  return (
    <FilterNumberInput
      onChange={onChange}
      value={typeof value === "number" ? value : 0}
    />
  );
}
