import {
  runProcedure,
  type CompileResult,
  type RunResult,
} from "@mp-lb/cutaway-core";
import { PlayIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ProcedureInputs } from "./ProcedureInputs";
import { ProcedurePicker } from "./ProcedurePicker";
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

/** Calls a procedure with values typed into a form, like a client would. */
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

  const procedure =
    program.procedures.find(({ name }) => name === selected) ??
    program.procedures[0];

  const procedureValues = procedure ? (values[procedure.name] ?? {}) : {};

  const run = () => {
    if (!procedure) return;

    const parsed = parseFormValues(procedure, procedureValues);

    setErrors((current) => ({
      ...current,
      [procedure.name]: parsed.ok ? {} : parsed.errors,
    }));

    if (parsed.ok) onResult(runProcedure(program, procedure.name, parsed.args));
  };

  return (
    <div className="grid grid-cols-1 gap-5 p-4">
      <div className="grid gap-1">
        <h2 className="font-heading text-base font-medium">Try it</h2>
        <p className="text-sm text-muted-foreground">
          Call a procedure the way a client would.
        </p>
      </div>
      <ProblemList onShowBlock={onShowBlock} problems={problems} />
      {procedure ? (
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            run();
          }}
        >
          <ProcedurePicker
            procedures={program.procedures}
            onSelect={setSelected}
            selected={procedure.name}
          />
          <ProcedureInputs
            errors={errors[procedure.name] ?? {}}
            inputs={procedure.inputs}
            onChange={(input, value) =>
              setValues((current) => ({
                ...current,
                [procedure.name]: {
                  ...current[procedure.name],
                  [input]: value,
                },
              }))
            }
            values={procedureValues}
          />
          <Button className="justify-self-start" type="submit">
            <PlayIcon />
            Run
          </Button>
        </form>
      ) : (
        <p className="text-sm text-muted-foreground">
          Drag a “when … is called” block from Procedures to make something to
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
