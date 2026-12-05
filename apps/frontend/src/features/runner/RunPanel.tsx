import {
  runEndpoint,
  type CompileResult,
  type RunResult,
} from "@mp-lb/cutaway-core";
import { PlayIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { EndpointInputs } from "./EndpointInputs";
import { EndpointPicker } from "./EndpointPicker";
import { ProblemList } from "./ProblemList";
import { ProgramJson } from "./ProgramJson";
import { RunResultView } from "./RunResultView";
import { parseFormValues } from "./parseFormValues";

type RunPanelProps = {
  compiled: CompileResult;
  result: RunResult | undefined;
  onResult: (result: RunResult) => void;
  onShowBlock: (nodeId: string) => void;
};

type FieldValues = Record<string, Record<string, string>>;

/** Calls an endpoint with values typed into a form, like a client would. */
export function RunPanel({
  compiled,
  result,
  onResult,
  onShowBlock,
}: RunPanelProps) {
  const { program, problems } = compiled;
  const [selected, setSelected] = useState<string>();
  const [values, setValues] = useState<FieldValues>({});
  const [errors, setErrors] = useState<FieldValues>({});

  const endpoint =
    program.endpoints.find(({ name }) => name === selected) ??
    program.endpoints[0];

  const endpointValues = endpoint ? (values[endpoint.name] ?? {}) : {};

  const run = () => {
    if (!endpoint) return;

    const parsed = parseFormValues(endpoint, endpointValues);

    setErrors((current) => ({
      ...current,
      [endpoint.name]: parsed.ok ? {} : parsed.errors,
    }));

    if (parsed.ok) onResult(runEndpoint(program, endpoint.name, parsed.args));
  };

  return (
    <div className="grid grid-cols-1 gap-5 p-4">
      <div className="grid gap-1">
        <h2 className="font-heading text-base font-medium">Try it</h2>
        <p className="text-sm text-muted-foreground">
          Call an endpoint the way a client would.
        </p>
      </div>
      <ProblemList onShowBlock={onShowBlock} problems={problems} />
      {endpoint ? (
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            run();
          }}
        >
          <EndpointPicker
            endpoints={program.endpoints}
            onSelect={setSelected}
            selected={endpoint.name}
          />
          <EndpointInputs
            errors={errors[endpoint.name] ?? {}}
            inputs={endpoint.inputs}
            onChange={(input, value) =>
              setValues((current) => ({
                ...current,
                [endpoint.name]: { ...current[endpoint.name], [input]: value },
              }))
            }
            values={endpointValues}
          />
          <Button className="justify-self-start" type="submit">
            <PlayIcon />
            Run
          </Button>
        </form>
      ) : (
        <p className="text-sm text-muted-foreground">
          Drag a “when … is called” block from Endpoints to make something to
          call.
        </p>
      )}
      {result ? (
        <>
          <Separator />
          <RunResultView onShowBlock={onShowBlock} result={result} />
        </>
      ) : null}
      <Separator />
      <ProgramJson program={program} />
    </div>
  );
}
