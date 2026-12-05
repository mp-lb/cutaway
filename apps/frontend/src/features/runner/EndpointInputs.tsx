import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type EndpointInputsProps = {
  inputs: string[];
  values: Record<string, string>;
  onChange: (input: string, value: string) => void;
};

/** One field per endpoint input. Numbers and true/false are recognised. */
export function EndpointInputs({
  inputs,
  values,
  onChange,
}: EndpointInputsProps) {
  if (inputs.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        This endpoint has no inputs.
      </p>
    );
  }

  return (
    <div className="grid gap-3">
      {inputs.map((input) => (
        <div className="grid gap-2" key={input}>
          <Label htmlFor={`input-${input}`}>{input}</Label>
          <Input
            id={`input-${input}`}
            onChange={(event) => onChange(input, event.target.value)}
            value={values[input] ?? ""}
          />
        </div>
      ))}
    </div>
  );
}
