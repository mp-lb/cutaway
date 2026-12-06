import type { Procedure } from "@mp-lb/cutaway-core";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type ProcedurePickerProps = {
  procedures: Procedure[];
  selected: string | undefined;
  onSelect: (name: string) => void;
};

/** Chooses which procedure to call. */
export function ProcedurePicker({
  procedures,
  selected,
  onSelect,
}: ProcedurePickerProps) {
  return (
    <div className="grid gap-2">
      <Label htmlFor="procedure-picker">Procedure</Label>
      <Select
        onValueChange={(value) => {
          if (typeof value === "string") onSelect(value);
        }}
        value={selected ?? null}
      >
        <SelectTrigger className="w-full" id="procedure-picker">
          <SelectValue placeholder="Choose a procedure" />
        </SelectTrigger>
        <SelectContent>
          {procedures.map(({ name }) => (
            <SelectItem key={name} value={name}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
