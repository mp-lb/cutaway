import type { ProcedureInput } from "@mp-lb/cutaway-core";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type InputFieldProps = {
  input: ProcedureInput;
  value: string;
  error: string | undefined;
  onChange: (value: string) => void;
};

const placeholders = {
  number: "42",
  text: "",
  list: "[1, 2, 3]",
};

/** The form control for one input: a true/false picker or a text box. */
export function InputField({ input, value, error, onChange }: InputFieldProps) {
  const id = `input-${input.name}`;

  if (input.type === "boolean") {
    return (
      <Select
        onValueChange={(next) => {
          if (typeof next === "string") onChange(next);
        }}
        value={value || null}
      >
        <SelectTrigger aria-invalid={Boolean(error)} className="w-full" id={id}>
          <SelectValue placeholder="Choose true or false" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="true">true</SelectItem>
          <SelectItem value="false">false</SelectItem>
        </SelectContent>
      </Select>
    );
  }

  return (
    <Input
      aria-invalid={Boolean(error)}
      className={input.type === "text" ? undefined : "font-mono"}
      id={id}
      inputMode={input.type === "number" ? "decimal" : undefined}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholders[input.type]}
      value={value}
    />
  );
}
