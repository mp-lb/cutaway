import { withoutIds, type Program } from "@mp-lb/cutaway-core";

type ProgramJsonProps = {
  program: Program;
};

/** The DSL the blocks compile to: the program the interpreter actually runs. */
export function ProgramJson({ program }: ProgramJsonProps) {
  return (
    <details className="min-w-0">
      <summary className="cursor-pointer text-sm font-medium">
        Program as JSON
      </summary>
      <p className="mt-2 text-sm text-muted-foreground">
        Your blocks become this JSON, and this is what runs.
      </p>
      <pre className="mt-2 max-h-96 max-w-full overflow-auto rounded-lg bg-muted p-3 text-xs">
        {JSON.stringify(withoutIds(program), null, 2)}
      </pre>
    </details>
  );
}
