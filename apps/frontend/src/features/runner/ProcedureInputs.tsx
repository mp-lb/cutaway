import type { ProcedureInput } from "@mp-lb/cutaway-core";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { InputField } from "./InputField";

type ProcedureInputsProps = {
  inputs: ProcedureInput[];
  values: Record<string, string>;
  errors: Record<string, string>;
  onChange: (input: string, value: string) => void;
};

/** One field per procedure input, each suited to the input's type. */
export function ProcedureInputs({
  inputs,
  values,
  errors,
  onChange,
}: ProcedureInputsProps) {
  if (inputs.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        This procedure has no inputs.
      </p>
    );
  }

  return (
    <div className="grid gap-3">
      {inputs.map((input) => (
        <div className="grid gap-2" key={input.name}>
          <Label htmlFor={`input-${input.name}`}>
            {input.name}
            <Badge variant="secondary">{input.type}</Badge>
          </Label>
          <InputField
            error={errors[input.name]}
            input={input}
            onChange={(value) => onChange(input.name, value)}
            value={values[input.name] ?? ""}
          />
          {errors[input.name] ? (
            <p className="text-sm text-destructive">{errors[input.name]}</p>
          ) : null}
        </div>
      ))}
    </div>
  );
}
