import { useState } from "react";
import { Input } from "@/components/ui/input";

type FilterNumberInputProps = {
  value: number;
  onChange: (value: number) => void;
};

/**
 * A number for a filter. Only whole, valid numbers are applied, so typing
 * "-" or "1." on the way to a number doesn't break the query.
 */
export function FilterNumberInput({ value, onChange }: FilterNumberInputProps) {
  const [draft, setDraft] = useState(String(value));
  const parsed = Number(draft);
  const valid = draft.trim() !== "" && Number.isFinite(parsed);

  return (
    <Input
      aria-invalid={!valid}
      aria-label="Value"
      className="h-8"
      inputMode="decimal"
      onChange={(event) => {
        const next = event.target.value;
        const number = Number(next);

        setDraft(next);
        if (next.trim() !== "" && Number.isFinite(number)) onChange(number);
      }}
      value={draft}
    />
  );
}
