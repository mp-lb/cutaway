import {
  parseInputText,
  runEndpoint,
  type Program,
  type RunResult,
} from "@mp-lb/cutaway-core";
import { PlayIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { EndpointInputs } from "./EndpointInputs";
import { EndpointPicker } from "./EndpointPicker";
import { ProblemList } from "./ProblemList";
import { RunResultView } from "./RunResultView";

type RunPanelProps = {
  program: Program;
  result: RunResult | undefined;
  onResult: (result: RunResult) => void;
  onShowBlock: (blockId: string) => void;
};

/** Calls an endpoint with values typed into a form, like a client would. */
export function RunPanel({
  program,
  result,
  onResult,
  onShowBlock,
}: RunPanelProps) {
  const [selected, setSelected] = useState<string>();

  const [values, setValues] = useState<Record<string, Record<string, string>>>(
    {},
  );

  const endpoint =
    program.endpoints.find(({ name }) => name === selected) ??
    program.endpoints[0];

  const endpointValues = endpoint ? (values[endpoint.name] ?? {}) : {};

  const run = () => {
    if (!endpoint) return;

    const args = Object.fromEntries(
      endpoint.inputs.map((input) => [
        input,
        parseInputText(endpointValues[input] ?? ""),
      ]),
    );

    onResult(runEndpoint(program, endpoint.name, args));
  };

  return (
    <div className="grid gap-5 p-4">
      <div className="grid gap-1">
        <h2 className="font-heading text-base font-medium">Try it</h2>
        <p className="text-sm text-muted-foreground">
          Call an endpoint the way a client would.
        </p>
      </div>
      <ProblemList onShowBlock={onShowBlock} problems={program.problems} />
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
    </div>
  );
}
